package com.nesty.student_management.service;

import com.nesty.student_management.entity.Filiere;
import com.nesty.student_management.entity.Student;
import com.nesty.student_management.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentService {
    private final StudentRepository studentRepository;

    private String generateMatricule(Filiere filiere) {

        // Compter le nombre d'etudiants déjà dans cette filière
        long count = studentRepository.countByFiliere(filiere) + 1;
        // Mapper la filiere à un code court
        String filiereCode = switch (filiere) {
            case Programmation -> "PRO";
            case Reseaux -> "RES";
            default -> "XXX";
        };
        return "WEBGRAM-" + filiereCode + "-" + String.format("%04d", count);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student saveStudent(Student student) {
        String matricule = generateMatricule(student.getFiliere());
        student.setMatricule(matricule);
        return studentRepository.save(student);
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student Not Found"));
    }

    public Student updateStudent(Long id, Student updatedStudent) {
        Student student = getStudentById(id);

        student.setNom(updatedStudent.getNom());
        student.setPrenom(updatedStudent.getPrenom());
        student.setDateNaissance(updatedStudent.getDateNaissance());
        student.setGenre(updatedStudent.getGenre());
        student.setNationalite(updatedStudent.getNationalite());
        student.setEmail(updatedStudent.getEmail());
        student.setTelephone(updatedStudent.getTelephone());
        student.setAdresse(updatedStudent.getAdresse());
        student.setFiliere(updatedStudent.getFiliere());
        student.setNiveau(updatedStudent.getNiveau());
        student.setAnneeInscription(updatedStudent.getAnneeInscription());
        student.setStatut(updatedStudent.getStatut());

        return studentRepository.save(student);
    }

    public void deleteStudent(Long id) {
        studentRepository.deleteById(id);
    }
}
