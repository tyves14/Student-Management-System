import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentModel } from '../../models/studentmodel';
import { StudentService } from '../../services/studentservice';
import { FiliereMap, StatutMap, NiveauMap, NationaliteMap, GenreMap } from '../../mappings/enums.mapping';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './student-list.html',
  styleUrls: ['./student-list.css'],
})

export class StudentList implements OnInit {

  constructor(private studentService: StudentService, private cd: ChangeDetectorRef) { }

  // ✅ Données
  students: StudentModel[] = [];
  filteredStudents: StudentModel[] = [];

  // 🔍 Recherche et filtres
  searchTerm = '';
  selectedFiliere = '';
  selectedStatut = '';

  // 🔀 Tri
  sortColumn: keyof StudentModel | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  // 📄 Pagination
  currentPage = 1;
  itemsPerPage = 5;

  // Mappings
  genreMap = GenreMap;
  filiereMap = FiliereMap;
  statutMap = StatutMap;
  niveauMap = NiveauMap;
  nationaliteMap = NationaliteMap;

  // Modal suppression
  studentToDelete: StudentModel | null = null;

  // Variables Toast Message
  toastMessage: string | null = null;
  toastType: 'success' | 'error' = 'success';

  // Statistiques Dashboard
  totalStudents = 0;
  totalProgrammation = 0;
  totalReseaux = 0;
  totalActifs = 0;
  totalInactifs = 0;

  // Normalisation des enums
  normalizeEnum(value: string): string {
    if (!value) return '';
    return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
  }

  // ---------------------------
  // RÉCUPÉRATION DES DONNÉES BACK-END
  // ---------------------------

  calculateStats(): void {
    this.totalStudents = this.students.length;

    this.totalProgrammation = this.students.filter(
      s => s.filiere === 'Programmation'
    ).length;

    this.totalReseaux = this.students.filter(
      s => s.filiere === 'Reseaux'
    ).length;

    this.totalActifs = this.students.filter(
      s => s.statut === 'Actif'
    ).length;

    this.totalInactifs = this.students.filter(
      s => s.statut === 'Inactif'
    ).length;
  }

  loadStudents(): void {
    this.studentService.getAll().subscribe({
      next: (data) => {

        this.students = data.map(student => ({
          ...student,
          statut: this.normalizeEnum(student.statut),
          filiere: this.normalizeEnum(student.filiere),
          niveau: this.normalizeEnum(student.niveau)
        }));

        this.applyFilters();
        this.calculateStats();
        this.cd.detectChanges();

      },
      error: (err) => console.error('Erreur chargement étudiants:', err)
    });
  }

  ngOnInit(): void {
    this.loadStudents();
  }

  // ---------------------------
  // FILTRAGE
  // ---------------------------
  applyFilters() {
    this.filteredStudents = this.students.filter(student =>
      (!this.searchTerm ||
        (student.nom + ' ' + student.prenom)
          .toLowerCase()
          .includes(this.searchTerm.toLowerCase())) &&
      (!this.selectedFiliere || student.filiere === this.selectedFiliere) &&
      (!this.selectedStatut || student.statut === this.selectedStatut)
    );

    this.currentPage = 1;
  }

  // ---------------------------
  // TRI
  // ---------------------------
  sort(column: keyof StudentModel) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.filteredStudents.sort((a, b) => {
      const valueA = a[column];
      const valueB = b[column];

      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  getSortIcon(column: string): string {
    if (this.sortColumn !== column) return '⬍';
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  // ---------------------------
  // PAGINATION
  // ---------------------------
  get paginatedStudents() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredStudents.slice(start, start + this.itemsPerPage);
  }

  get totalPages() {
    return Math.max(1, Math.ceil(this.filteredStudents.length / this.itemsPerPage));
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  // ---------------------------
  // BOUTONS ACTIONS
  // ---------------------------

  openDeleteModal(student: StudentModel) {
    this.studentToDelete = student;
  }

  closeModal() {
    this.studentToDelete = null;
  }

  // Toast Message 

  showToast(message: string, type: 'success' | 'error') {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => this.toastMessage = null, 3000);
  }

  confirmDelete(): void {
    if (!this.studentToDelete) return;

    const id = this.studentToDelete.id;

    this.studentService.delete(id).subscribe({
      next: () => {

        this.showToast('Étudiant supprimé avec succès 🎓', 'success');

        // Fermer le modal immédiatement
        this.studentToDelete = null;

        // Recharger depuis le backend
        this.loadStudents();

      },
      error: () => {
        this.showToast('Impossible de supprimer l’étudiant', 'error');
      }
    });
    
  }

}