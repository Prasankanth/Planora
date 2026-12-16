package com.planora.repo;

import com.planora.entity.StudyFile;
import com.planora.entity.Subject;
import com.planora.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudyFileRepository extends JpaRepository<StudyFile, Long> {
    List<StudyFile> findByOwnerOrderByUploadedAtDesc(User owner);
    List<StudyFile> findByOwnerAndSubject(User owner, Subject subject);
}
