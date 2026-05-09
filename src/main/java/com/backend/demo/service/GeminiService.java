package com.backend.demo.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private final HttpClient httpClient;

    public GeminiService() {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    public String generateContent(String prompt) {
        try {
            // Use ObjectMapper for safe JSON formatting
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            java.util.Map<String, Object> requestMap = new java.util.HashMap<>();
            
            // Note: Google Search tool disabled due to API quota restrictions (429)
            // java.util.Map<String, Object> googleSearch = new java.util.HashMap<>();
            // googleSearch.put("google_search", new java.util.HashMap<>());
            // requestMap.put("tools", java.util.List.of(googleSearch));

            java.util.Map<String, Object> partsMap = new java.util.HashMap<>();
            partsMap.put("text", prompt);
            java.util.Map<String, Object> contentsMap = new java.util.HashMap<>();
            contentsMap.put("parts", java.util.List.of(partsMap));
            requestMap.put("contents", java.util.List.of(contentsMap));
            String requestBody = mapper.writeValueAsString(requestMap);

            // Using gemini-flash-latest as it is the most stable and available model for this API key
            String apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=" + apiKey;
            
            System.out.println("--- Gemini API Request ---");
            System.out.println("URL: " + apiUrl.replace(apiKey, "REDACTED"));
            
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(30))
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            System.out.println("Gemini Response Status: " + response.statusCode());

            if (response.statusCode() == 200) {
                // Proper JSON parsing using ObjectMapper
                com.fasterxml.jackson.databind.JsonNode root = mapper.readTree(response.body());
                com.fasterxml.jackson.databind.JsonNode candidates = root.path("candidates");
                if (candidates.isArray() && candidates.size() > 0) {
                    com.fasterxml.jackson.databind.JsonNode parts = candidates.get(0).path("content").path("parts");
                    if (parts.isArray() && parts.size() > 0) {
                        String result = parts.get(0).path("text").asText();
                        System.out.println("Gemini Success: " + (result.length() > 50 ? result.substring(0, 50) + "..." : result));
                        return result;
                    }
                }
                System.err.println("Gemini Response Format Error: " + response.body());
                return "Maaf, terjadi kendala teknis dalam memproses jawaban. Silakan coba beberapa saat lagi.";
            } else {
                System.err.println("Gemini API Error Body: " + response.body());
                return getFallbackResponse(prompt);
            }
        } catch (Exception e) {
            System.err.println("Error calling Gemini API: " + e.getMessage());
            e.printStackTrace();
            return getFallbackResponse(prompt);
        }
    }

    private String getFallbackResponse(String prompt) {
        String lowerPrompt = prompt.toLowerCase();
        if (lowerPrompt.contains("stok") || lowerPrompt.contains("tersedia") || lowerPrompt.contains("motor")) {
            return "Saat ini saya memiliki data stok motor seperti Vario, NMax, Beat, dan KLX. Anda bisa mengecek ketersediaan detailnya di menu Katalog.";
        } else if (lowerPrompt.contains("sewa") || lowerPrompt.contains("rental") || lowerPrompt.contains("harga")) {
            return "Untuk penyewaan, Anda bisa langsung memilih motor di Katalog. Harga sewa kami berkisar antara Rp100.000 hingga Rp250.000 per hari tergantung jenis motor.";
        } else {
            return "Mohon maaf, saya sedang mengalami kendala koneksi ke server pusat. Namun, Anda tetap bisa melakukan transaksi penyewaan melalui menu aplikasi yang tersedia.";
        }
    }
}
