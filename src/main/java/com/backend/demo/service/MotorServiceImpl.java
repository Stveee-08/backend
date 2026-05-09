package com.backend.demo.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.backend.demo.dto.MotorDto;
import com.backend.demo.mapper.MotorMapper;
import com.backend.demo.model.Motor;
import com.backend.demo.repository.MotorRepository;

@Service
public class MotorServiceImpl implements MotorService {

    private final MotorRepository repository;

    public MotorServiceImpl(MotorRepository repository) {
        this.repository = repository;
    }

    @Override
    public List<MotorDto> findAll() {
        return repository.findAll().stream().map(MotorMapper::toDto).collect(Collectors.toList());
    }

    @Override
    public MotorDto findById(Long id) {
        Motor motor = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Motor not found for id=" + id));
        return MotorMapper.toDto(motor);
    }

    @Override
    public MotorDto create(MotorDto motor) {
        Motor saved = repository.save(MotorMapper.toEntity(motor));
        return MotorMapper.toDto(saved);
    }

    @Override
    public MotorDto update(Long id, MotorDto motor) {
        if (!repository.existsById(id)) {
            throw new IllegalArgumentException("Motor not found for id=" + id);
        }
        Motor entity = MotorMapper.toEntity(motor);
        entity.setId(id);
        Motor updated = repository.save(entity);
        return MotorMapper.toDto(updated);
    }

    @Override
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new IllegalArgumentException("Motor not found for id=" + id);
        }
        repository.deleteById(id);
    }
}
