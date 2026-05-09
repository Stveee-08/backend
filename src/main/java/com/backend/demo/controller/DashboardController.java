package com.backend.demo.controller;

import com.backend.demo.model.Rental;
import com.backend.demo.repository.MotorRepository;
import com.backend.demo.repository.RentalRepository;
import com.backend.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final MotorRepository motorRepository;
    private final RentalRepository rentalRepository;
    private final UserRepository userRepository;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalMotors = motorRepository.count();
        long totalUsers = userRepository.count();
        List<Rental> allRentals = rentalRepository.findAll();

        double totalRevenue = allRentals.stream().mapToDouble(Rental::getTotalCost).sum();
        
        long activeRentals = allRentals.stream()
                .filter(r -> r.getEndDate().isAfter(LocalDate.now()) || r.getEndDate().isEqual(LocalDate.now()))
                .count();

        stats.put("totalMotors", totalMotors);
        stats.put("totalUsers", totalUsers);
        stats.put("totalRevenue", totalRevenue);
        stats.put("activeRentals", activeRentals);

        return ResponseEntity.ok(stats);
    }
}
