package com.planora.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

/** Small "data transfer objects": exactly what goes in/out of the API. */
public class Dtos {
    public record RegisterRequest(@NotBlank String name, @Email @NotBlank String email, @Size(min = 6) String password) {}
    public record LoginRequest(@NotBlank String email, @NotBlank String password) {}
    public record AuthResponse(String token, String name, String email) {}
    public record SubjectRequest(@NotBlank String name) {}
    public record SubjectDto(Long id, String name) {}
    public record FileDto(Long id, String name, String category, long size, Long subjectId,
                          String subjectName, LocalDateTime uploadedAt, boolean textExtracted) {}
    public record ChatRequest(@NotBlank String message, Long subjectId) {}
    public record PredictRequest(@NotNull Long subjectId) {}
    public record AnswerRequest(@NotBlank String question, @NotNull Integer marks) {}
}
