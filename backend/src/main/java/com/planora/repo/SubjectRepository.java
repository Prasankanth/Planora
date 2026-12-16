package com.planora.repo;

import com.planora.entity.Subject;
import com.planora.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SubjectRepository extends JpaRepository<Subject, Long> {
    List<Subject> findByOwnerOrderByNameAsc(User owner);
}
