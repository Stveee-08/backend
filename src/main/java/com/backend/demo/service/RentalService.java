package com.backend.demo.service;

import com.backend.demo.dto.RentalDto;
import com.backend.demo.model.Motor;
import com.backend.demo.model.Rental;
import com.backend.demo.model.User;
import com.backend.demo.repository.MotorRepository;
import com.backend.demo.repository.RentalRepository;
import com.backend.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RentalService {

    private final RentalRepository rentalRepository;
    private final MotorRepository motorRepository;
    private final UserRepository userRepository;
    
    private final String SIM_UPLOAD_DIR = "uploads/sim/";

    @Transactional
    public RentalDto createRental(RentalDto dto, MultipartFile simFile) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Motor motor = motorRepository.findById(dto.getMotorId())
                .orElseThrow(() -> new IllegalArgumentException("Motor not found"));

        if (!motor.isAvailable()) {
            throw new IllegalStateException("Motor is not available for rent");
        }

        long days = ChronoUnit.DAYS.between(dto.getStartDate(), dto.getEndDate());
        if (days <= 0) days = 1;

        double totalCost = days * motor.getDailyRate();
        
        String simFilePath = null;
        if (simFile != null && !simFile.isEmpty()) {
            try {
                Path uploadPath = Paths.get(SIM_UPLOAD_DIR);
                if (!Files.exists(uploadPath)) {
                    Files.createDirectories(uploadPath);
                }
                String fileName = UUID.randomUUID().toString() + "_" + simFile.getOriginalFilename();
                Path filePath = uploadPath.resolve(fileName);
                Files.copy(simFile.getInputStream(), filePath);
                simFilePath = fileName;
            } catch (IOException e) {
                throw new RuntimeException("Could not store SIM file", e);
            }
        }

        Rental rental = Rental.builder()
                .user(user)
                .motor(motor)
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .totalCost(totalCost)
                .fullName(dto.getFullName())
                .nik(dto.getNik())
                .simFilePath(simFilePath)
                .paymentMethod(dto.getPaymentMethod())
                .paymentStatus(dto.getPaymentStatus() != null ? dto.getPaymentStatus() : "PENDING")
                .build();

        motor.setAvailable(false);
        motorRepository.save(motor);
        
        Rental saved = rentalRepository.save(rental);
        
        return mapToDto(saved);
    }

    public List<RentalDto> getAllRentals() {
        return rentalRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private RentalDto mapToDto(Rental rental) {
        return RentalDto.builder()
                .id(rental.getId())
                .userId(rental.getUser().getId())
                .motorId(rental.getMotor().getId())
                .startDate(rental.getStartDate())
                .endDate(rental.getEndDate())
                .totalCost(rental.getTotalCost())
                .fullName(rental.getFullName())
                .nik(rental.getNik())
                .simFilePath(rental.getSimFilePath())
                .paymentMethod(rental.getPaymentMethod())
                .paymentStatus(rental.getPaymentStatus())
                .build();
    }
}
