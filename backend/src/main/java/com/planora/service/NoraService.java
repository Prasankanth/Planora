package com.planora.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.planora.entity.StudyFile;
import com.planora.entity.Subject;
import com.planora.entity.User;
import com.planora.repo.StudyFileRepository;
import com.planora.repo.SubjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NoraService {
    private final AiService ai;
    private final StudyFileRepository files;
    private final SubjectRepository subjects;
    private final ObjectMapper mapper;

    record Chunk(String file, int page, String text) {}

    // ---------- 1. Chat with your documents (simple RAG) ----------
    public Map<String, Object> chat(User user, String question, Long subjectId) {
        List<Chunk> top = topChunks(filesFor(user, subjectId), question, 5);   // RETRIEVE
        String context = top.stream()
                .map(c -> "[" + c.file() + ", page " + c.page() + "]\n" + c.text())
                .collect(Collectors.joining("\n---\n"));
        String system = "You are Nora, a friendly study assistant for university students. "
                + "Answer in simple English. Use the CONTEXT from the student's own notes first and mention "
                + "the file and page you used. If the context does not contain the answer, say "
                + "'This was not found in your notes' and then answer briefly from general knowledge.";
        String answer = ai.chat(system, "CONTEXT:\n" + context + "\n\nQUESTION: " + question); // GENERATE
        List<String> sources = top.stream().map(c -> c.file() + " - page " + c.page()).distinct().toList();
        return Map.of("answer", answer, "sources", sources);
    }

    // ---------- 2. Question prediction (based ONLY on uploaded papers) ----------
    public List<Map<String, Object>> predict(User user, Long subjectId) {
        List<StudyFile> all = filesFor(user, subjectId);
        List<StudyFile> papers = all.stream().filter(f -> "PYQ".equals(f.getCategory())).toList();
        List<StudyFile> source = papers.isEmpty() ? all : papers;
        StringBuilder material = new StringBuilder();
        for (StudyFile f : source) {
            if (f.getExtractedText() == null || f.getExtractedText().isBlank()) continue;
            String t = f.getExtractedText();
            material.append("=== FILE: ").append(f.getOriginalName()).append(" ===\n")
                    .append(t, 0, Math.min(t.length(), 9000)).append("\n");
            if (material.length() > 27000) break;
        }
        if (material.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Upload previous-year papers or notes (PDF/TXT) for this subject first.");

        String system = "You are an exam analyst. Study ONLY the documents given. Predict up to 10 likely exam questions. "
                + "NEVER invent how often a question appeared - only mention papers/pages that really exist in the documents. "
                + "Return ONLY a JSON array (no markdown). Each item: "
                + "{\"question\":string,\"unit\":string,\"type\":\"2-mark|5-mark|10-mark|16-mark\","
                + "\"importance\":\"High|Medium|Low\",\"reason\":string,"
                + "\"references\":[\"FileName, page N\"],\"score\":number 0-100}";
        String raw = ai.chat(system, material.toString());
        try {
            String json = raw.replaceAll("(?s)```json|```", "").trim();
            return mapper.readValue(json, new TypeReference<List<Map<String, Object>>>() {});
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "The AI returned an unreadable answer. Try again.");
        }
    }

    // ---------- 3. Answer generator ----------
    public String answer(String question, int marks) {
        String size = switch (marks) {
            case 2 -> "2-3 sharp sentences with a definition";
            case 5 -> "about 150 words with a short heading and 4-5 points";
            case 10 -> "about 350 words with headings: Introduction, Key Points, Example, Conclusion";
            default -> "about 600 words with headings, sub-points, an example and a conclusion";
        };
        String system = "You are Nora. Write a " + marks + "-mark university exam answer in simple, accurate English. "
                + "Length: " + size + ". Use headings and bullet points.";
        return ai.chat(system, question);
    }

    // ---------- helpers ----------
    private List<StudyFile> filesFor(User user, Long subjectId) {
        if (subjectId == null) return files.findByOwnerOrderByUploadedAtDesc(user);
        Subject s = subjects.findById(subjectId)
                .filter(x -> x.getOwner().getId().equals(user.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Subject not found"));
        return files.findByOwnerAndSubject(user, s);
    }

    /** Beginner-friendly retrieval: split pages into chunks and rank them by keyword matches.
     *  Upgrade later with embeddings + a vector database (see README roadmap). */
    private List<Chunk> topChunks(List<StudyFile> list, String question, int limit) {
        Set<String> words = Arrays.stream(question.toLowerCase().split("\\W+"))
                .filter(w -> w.length() > 3).collect(Collectors.toSet());
        Pattern header = Pattern.compile("^\\[Page (\\d+)]\\n");
        List<Map.Entry<Integer, Chunk>> scored = new ArrayList<>();
        for (StudyFile f : list) {
            if (f.getExtractedText() == null) continue;
            for (String part : f.getExtractedText().split("(?=\\[Page \\d+]\\n)")) {
                Matcher m = header.matcher(part);
                if (!m.find()) continue;
                int page = Integer.parseInt(m.group(1));
                String body = part.substring(m.end());
                for (int i = 0; i < body.length(); i += 1200) {
                    String text = body.substring(i, Math.min(body.length(), i + 1200));
                    String low = text.toLowerCase();
                    int score = (int) words.stream().filter(low::contains).count();
                    if (score > 0) scored.add(Map.entry(score, new Chunk(f.getOriginalName(), page, text)));
                }
            }
        }
        scored.sort((a, b) -> b.getKey() - a.getKey());
        return scored.stream().limit(limit).map(Map.Entry::getValue).toList();
    }
}
