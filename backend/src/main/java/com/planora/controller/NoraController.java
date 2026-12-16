package com.planora.controller;

import com.planora.config.CurrentUser;
import com.planora.dto.Dtos.*;
import com.planora.service.NoraService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/nora")
@RequiredArgsConstructor
public class NoraController {
    private final NoraService nora;
    private final CurrentUser me;

    @PostMapping("/chat")
    public Map<String, Object> chat(@Valid @RequestBody ChatRequest r) {
        return nora.chat(me.get(), r.message(), r.subjectId());
    }

    @PostMapping("/predict")
    public List<Map<String, Object>> predict(@Valid @RequestBody PredictRequest r) {
        return nora.predict(me.get(), r.subjectId());
    }

    @PostMapping("/answer")
    public Map<String, String> answer(@Valid @RequestBody AnswerRequest r) {
        return Map.of("answer", nora.answer(r.question(), r.marks()));
    }
}
