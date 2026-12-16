package com.planora.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Getter @Setter
public class StudyFile {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String originalName;
    private String storedName;      // random name on disk
    private String contentType;
    private String category;        // NOTES, PYQ (previous year questions), SYLLABUS ...
    private long size;
    @ManyToOne
    private Subject subject;
    @ManyToOne(optional = false)
    private User owner;
    @Column(columnDefinition = "TEXT")
    private String extractedText;   // text read from the PDF, used by Nora
    private LocalDateTime uploadedAt = LocalDateTime.now();
}
