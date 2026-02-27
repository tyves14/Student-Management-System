package com.nesty.student_management.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "students")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String matricule;

    @NotBlank
    private String nom;

    @NotBlank
    private String prenom;

    private LocalDate dateNaissance;

    @Enumerated(EnumType.STRING)
    private Genre genre;

    @Enumerated(EnumType.STRING)
    private Nationalite nationalite;

    @Email
    @Column(unique = true)
    private String email;

    private String telephone;

    private String adresse;

    @Enumerated(EnumType.STRING)
    private Filiere filiere;

    @Enumerated(EnumType.STRING)
    private Niveau niveau;

    private Integer anneeInscription;

    @Enumerated(EnumType.STRING)
    private Statut statut;
}
