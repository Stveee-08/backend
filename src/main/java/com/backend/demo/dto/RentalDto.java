package com.backend.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RentalDto {
    private Long id;
    private Long userId;
    private Long motorId;
    private LocalDate startDate;
    private LocalDate endDate;
    private double totalCost;
    private String fullName;
    private String nik;
    private String simFilePath;
    private String paymentMethod;
    private String paymentStatus;
}
