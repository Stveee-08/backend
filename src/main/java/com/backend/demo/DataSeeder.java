package com.backend.demo;

import com.backend.demo.model.Motor;
import com.backend.demo.model.Role;
import com.backend.demo.model.User;
import com.backend.demo.repository.MotorRepository;
import com.backend.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final MotorRepository motorRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Seed Admin
        if (userRepository.findByEmail("admin@rental.com").isEmpty()) {
            User admin = User.builder()
                    .name("Administrator")
                    .email("admin@rental.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .build();
            userRepository.save(admin);
            System.out.println("Admin user created: admin@rental.com / admin123");
        }

        List<Motor> dummyMotors = List.of(
                new Motor(null, "Honda", "Vario 150", "B 1234 ABC", 150000.0, true),
                new Motor(null, "Yamaha", "NMax 155", "D 5678 DEF", 200000.0, true),
                new Motor(null, "Honda", "Beat CBS", "L 9012 GHI", 100000.0, true),
                new Motor(null, "Kawasaki", "KLX 150", "AB 3456 JKL", 250000.0, true),
                new Motor(null, "Vespa", "Sprint 150", "B 6789 VES", 350000.0, true),
                new Motor(null, "Honda", "PCX 160", "D 2468 PCX", 250000.0, true),
                new Motor(null, "Yamaha", "Lexi 125", "L 1357 LEX", 120000.0, true),
                new Motor(null, "Suzuki", "GSX-R150", "F 8642 GSX", 200000.0, true)
        );

        for (Motor m : dummyMotors) {
            if (!motorRepository.existsByLicensePlate(m.getLicensePlate())) {
                motorRepository.save(m);
            }
        }
        System.out.println("Motor catalog has been synchronized!");
    }
}
