package com.planora.controller;

import com.planora.config.CurrentUser;
import com.planora.dto.Dtos.FileDto;
import com.planora.entity.StudyFile;
import com.planora.entity.Subject;
import com.planora.entity.User;
import com.planora.repo.StudyFileRepository;
import com.planora.repo.SubjectRepository;
import com.planora.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {
    private final StudyFileRepository files;
    private final SubjectRepository subjects;
    private final DocumentService docs;
    private final CurrentUser me;
    @Value("${planora.storage-dir}") private String storageDir;

    @GetMapping
    public List<FileDto> list() {
        return files.findByOwnerOrderByUploadedAtDesc(me.get()).stream().map(this::dto).toList();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public FileDto upload(@RequestParam MultipartFile file,
                          @RequestParam(required = false) Long subjectId,
                          @RequestParam(defaultValue = "NOTES") String category) throws IOException {
        User u = me.get();
        Subject s = null;
        if (subjectId != null) s = subjects.findById(subjectId)
                .filter(x -> x.getOwner().getId().equals(u.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Subject not found"));

        Path dir = Paths.get(storageDir, String.valueOf(u.getId()));   // one private folder per student
        Files.createDirectories(dir);
        String stored = UUID.randomUUID().toString();
        Path target = dir.resolve(stored);
        file.transferTo(target.toAbsolutePath());

        String original = file.getOriginalFilename() == null ? "file" : Paths.get(file.getOriginalFilename()).getFileName().toString();
        StudyFile f = new StudyFile();
        f.setOriginalName(original);
        f.setStoredName(stored);
        f.setContentType(file.getContentType());
        f.setCategory(category);
        f.setSize(file.getSize());
        f.setSubject(s);
        f.setOwner(u);
        f.setExtractedText(docs.extract(target, original));
        return dto(files.save(f));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable Long id) {
        StudyFile f = owned(id);
        Path path = Paths.get(storageDir, String.valueOf(f.getOwner().getId()), f.getStoredName());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(f.getOriginalName()).build().toString())
                .contentType(f.getContentType() == null ? MediaType.APPLICATION_OCTET_STREAM : MediaType.parseMediaType(f.getContentType()))
                .body(new FileSystemResource(path));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) throws IOException {
        StudyFile f = owned(id);
        Files.deleteIfExists(Paths.get(storageDir, String.valueOf(f.getOwner().getId()), f.getStoredName()));
        files.delete(f);
    }

    private StudyFile owned(Long id) {
        return files.findById(id).filter(x -> x.getOwner().getId().equals(me.get().getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found"));
    }

    private FileDto dto(StudyFile f) {
        return new FileDto(f.getId(), f.getOriginalName(), f.getCategory(), f.getSize(),
                f.getSubject() == null ? null : f.getSubject().getId(),
                f.getSubject() == null ? null : f.getSubject().getName(),
                f.getUploadedAt(), f.getExtractedText() != null && !f.getExtractedText().isBlank());
    }
}
