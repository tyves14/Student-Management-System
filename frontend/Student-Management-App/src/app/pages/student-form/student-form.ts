import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FiliereMap, StatutMap, NiveauMap, NationaliteMap, GenreMap } from '../../mappings/enums.mapping';
import { StudentService } from '../../services/studentservice';
import { StudentModel } from '../../models/studentmodel';

@Component({
  selector: 'app-student-form',
  standalone: true, // ✅ obligatoire
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './student-form.html',
  styleUrls: ['./student-form.css'],
})

export class StudentForm {

  currentStep = 0;

  // 🔥 Toast
  toastMessage = signal<string | null>(null);
  toastType = signal<'success' | 'error'>('success');

  steps = ['Informations personnelles', 'Contact et cursus'];

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute)
  private studentService = inject(StudentService);

  isEditMode = false;
  studentId: number | null = null;

  addStudent: FormGroup = this.fb.group({
    // Step 1: Infos personnelles
    nom: ['', [Validators.required, Validators.minLength(2)]],
    prenom: ['', [Validators.required, Validators.minLength(2)]],
    dateNaissance: ['', Validators.required],
    genre: ['', Validators.required],
    nationalite: ['', Validators.required],

    // Step 2: Contact et cursus
    email: ['', [Validators.required, Validators.email]],
    telephone: ['', Validators.required],
    adresse: ['', [Validators.required, Validators.minLength(2)]],
    filiere: ['', Validators.required],
    niveau: ['', Validators.required],
    anneeInscription: [new Date().getFullYear(), Validators.required],
    statut: ['Actif', Validators.required],
  });

  // Utilisation des mappings
  genreMap = GenreMap;
  genreKeys = Object.keys(GenreMap);

  filiereMap = FiliereMap;
  filiereKeys = Object.keys(FiliereMap);

  statutMap = StatutMap;
  statutKeys = Object.keys(StatutMap);

  niveauMap = NiveauMap;
  niveauKeys = Object.keys(NiveauMap);

  nationaliteMap = NationaliteMap;
  nationaliteKeys = Object.keys(NationaliteMap);

  // Vérifier si on est en mode édition
  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.studentId = +params['id'];
        this.loadStudent(this.studentId);
      }
    });
  }

  // Remplir le formulaire avec les données de l'id correspondant
  private loadStudent(id: number) {
    this.studentService.getById(id).subscribe({
      next: (student) => {
        this.addStudent.patchValue(student);
      },
      error: () => this.showToast('Impossible de charger l’étudiant', 'error')
    });
  }

  // ✅ Validation centralisée
  isInvalid(field: string): boolean {
    const control = this.addStudent.get(field);
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  getErrorMessage(field: string): string {
    const control = this.addStudent.get(field);
    if (!control || !control.errors) return '';

    if (control.errors['required']) return 'Ce champ est obligatoire';
    if (control.errors['email']) return 'Adresse email invalide';
    if (control.errors['minlength']) return `Minimum ${control.errors['minlength'].requiredLength} caractères requis`;
    if (control.errors['pattern']) return 'Format invalide';

    return 'Valeur invalide';
  }

  // 🔥 Toast
  showToast(message: string, type: 'success' | 'error') {
    this.toastMessage.set(message);
    this.toastType.set(type);

    setTimeout(() => this.toastMessage.set(null), 3000);
  }

  // 🔹 Navigation étapes
  nextStep(): void {
    if (!this.isStepValid()) {
      this.markCurrentStepTouched();

      setTimeout(() => {
        this.scrollToFirstError();
      });

      return;
    }

    this.currentStep++;
  }

  prevStep(): void {
    if (this.currentStep > 0) this.currentStep--;
  }

  goBack(): void {
    this.router.navigate(['/list']);
  }

  private isStepValid(): boolean {
    const fields = this.currentStep === 0
      ? ['nom', 'prenom', 'dateNaissance', 'genre', 'nationalite']
      : ['email', 'telephone', 'adresse', 'filiere', 'niveau', 'anneeInscription', 'statut'];
    return fields.every(f => this.addStudent.get(f)?.valid);
  }

  private markCurrentStepTouched(): void {
    const fields = this.currentStep === 0
      ? ['nom', 'prenom', 'dateNaissance', 'genre', 'nationalite']
      : ['email', 'telephone', 'adresse', 'filiere', 'niveau', 'anneeInscription', 'statut'];
    fields.forEach(f => this.addStudent.get(f)?.markAsTouched());
  }

  // 🔹 Scroll automatique vers première erreur
  private scrollToFirstError(): void {
    const firstInvalid: HTMLElement | null = document.querySelector('.form-invalid');
    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstInvalid.focus();
    }
  }

  // 🔹 Submit final pour update ou create
  saveStudent(): void {
    if (!this.addStudent.valid) {
      this.addStudent.markAllAsTouched();
      setTimeout(() => {
        this.scrollToFirstError();
      });

      return this.showToast('Formulaire invalide', 'error');
    }

    const studentData: StudentModel = this.addStudent.value;

    if (this.isEditMode && this.studentId !== null) {

      // Update
      this.studentService.update(this.studentId, studentData).subscribe({
        next: () => {
          this.showToast('Étudiant modifié avec succès 🎓', 'success');

          setTimeout(() => {
            this.router.navigate(['/list']);
          }, 2000);
        },
        error: () => this.showToast('Impossible de modifier l’étudiant', 'error')
      });

    } else {

      // Create
      this.studentService.create(studentData).subscribe({
        next: () => {
          this.showToast('Étudiant ajouté avec succès 🎓', 'success');
          this.addStudent.reset({
            anneeInscription: new Date().getFullYear(),
            statut: 'Actif'
          });

          this.currentStep = 0;

          setTimeout(() => {
            this.router.navigate(['/list']);
          }, 2000);
        },

        error: () => this.showToast('Impossible d’ajouter l’étudiant', 'error')
      });

    }

  }

}
