package com.nesty.student_management.repository;

import com.nesty.student_management.entity.Filiere;
import com.nesty.student_management.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    long countByFiliere(Filiere filiere);
}
