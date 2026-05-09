package com.backend.demo.controller;

import com.backend.demo.dto.RentalDto;
import com.backend.demo.service.RentalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/rentals")
@RequiredArgsConstructor
public class RentalController {

    private final RentalService rentalService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<RentalDto> createRental(
            @RequestPart("rental") RentalDto request,
            @RequestPart(value = "simFile", required = false) MultipartFile simFile) {
        return ResponseEntity.ok(rentalService.createRental(request, simFile));
    }

    @GetMapping
    public ResponseEntity<List<RentalDto>> getAllRentals() {
        return ResponseEntity.ok(rentalService.getAllRentals());
    }
}
