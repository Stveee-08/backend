package com.backend.demo.service;

import com.backend.demo.model.Motor;
import com.backend.demo.repository.MotorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AIChatService {

    private final GeminiService geminiService;
    private final MotorRepository motorRepository;

    public String processChat(String userMessage) {
        // Simple RAG implementation: Always fetch current motor stock to provide context
        List<Motor> allMotors = motorRepository.findAll();
        
        String context = allMotors.stream()
                .map(m -> String.format("- %s %s (Plat: %s, Harga: Rp%.0f/hari) - Status: %s",
                        m.getMake(), m.getModel(), m.getLicensePlate(), m.getDailyRate(),
                        m.isAvailable() ? "Tersedia" : "Sedang Disewa"))
                .collect(Collectors.joining("\n"));

        String systemPrompt = "Kamu adalah asisten AI untuk rental motor. " +
                "Gunakan informasi database berikut untuk menjawab pertanyaan pengguna.\n" +
                "Database Motor Saat Ini:\n" + context + "\n\n" +
                "Pertanyaan Pengguna: " + userMessage + "\n\n" +
                "Jawablah dengan ramah dan ringkas dalam bahasa Indonesia.";

        return geminiService.generateContent(systemPrompt);
    }
}
