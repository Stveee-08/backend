package com.backend.demo.service;

import java.util.List;

import com.backend.demo.dto.MotorDto;

public interface MotorService {
    List<MotorDto> findAll();

    MotorDto findById(Long id);

    MotorDto create(MotorDto motor);

    MotorDto update(Long id, MotorDto motor);

    void delete(Long id);
}
