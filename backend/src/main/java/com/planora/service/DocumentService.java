package com.planora.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import java.nio.file.Files;
import java.nio.file.Path;

/** Reads text out of uploaded files. Every page is tagged "[Page N]" so Nora can cite page numbers. */
@Service
public class DocumentService {
    public String extract(Path file, String originalName) {
        String name = originalName.toLowerCase();
        try {
            if (name.endsWith(".pdf")) {
                StringBuilder sb = new StringBuilder();
                try (PDDocument doc = Loader.loadPDF(file.toFile())) {
                    PDFTextStripper stripper = new PDFTextStripper();
                    for (int i = 1; i <= doc.getNumberOfPages(); i++) {
                        stripper.setStartPage(i);
                        stripper.setEndPage(i);
                        sb.append("[Page ").append(i).append("]\n").append(stripper.getText(doc)).append("\n");
                    }
                }
                return sb.toString();
            }
            if (name.endsWith(".txt")) return "[Page 1]\n" + Files.readString(file);
        } catch (Exception e) {
            System.err.println("Could not extract text from " + originalName + ": " + e.getMessage());
        }
        return ""; // DOCX / PPTX / images: add Apache POI or OCR later (see README roadmap)
    }
}
