package com.backend.demo.mapper;

import com.backend.demo.dto.MotorDto;
import com.backend.demo.model.Motor;

public final class MotorMapper {
    private MotorMapper() {
        // utility
    }

    public static Motor toEntity(MotorDto dto) {
        if (dto == null) {
            return null;
        }
        Motor motor = new Motor();
        motor.setId(dto.getId());
        motor.setMake(dto.getMake());
        motor.setModel(dto.getModel());
        motor.setLicensePlate(dto.getLicensePlate());
        motor.setDailyRate(dto.getDailyRate());
        motor.setAvailable(dto.isAvailable());
        return motor;
    }

    public static MotorDto toDto(Motor entity) {
        if (entity == null) {
            return null;
        }
        MotorDto dto = new MotorDto();
        dto.setId(entity.getId());
        dto.setMake(entity.getMake());
        dto.setModel(entity.getModel());
        dto.setLicensePlate(entity.getLicensePlate());
        dto.setDailyRate(entity.getDailyRate());
        dto.setAvailable(entity.isAvailable());
        return dto;
    }
}
