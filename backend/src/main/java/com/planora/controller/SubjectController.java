package com.planora.controller;

import com.planora.config.CurrentUser;
import com.planora.dto.Dtos.*;
import com.planora.entity.Subject;
import com.planora.repo.SubjectRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/subjects")
@RequiredArgsConstructor
public class SubjectController {
    private final SubjectRepository subjects;
    private final CurrentUser me;

    @GetMapping
    public List<SubjectDto> list() {
        return subjects.findByOwnerOrderByNameAsc(me.get()).stream().map(s -> new SubjectDto(s.getId(), s.getName())).toList();
    }

    @PostMapping
    public SubjectDto create(@Valid @RequestBody SubjectRequest r) {
        Subject s = new Subject();
        s.setName(r.name().trim());
        s.setOwner(me.get());
        s = subjects.save(s);
        return new SubjectDto(s.getId(), s.getName());
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        Subject s = subjects.findById(id).filter(x -> x.getOwner().getId().equals(me.get().getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Subject not found"));
        subjects.delete(s);
    }
}
