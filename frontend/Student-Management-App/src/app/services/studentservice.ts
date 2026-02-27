import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StudentModel } from '../models/studentmodel';

@Injectable({
  providedIn: 'root',
})

export class StudentService {

  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/students';

  getAll(): Observable <StudentModel[]> {
    return this.http.get<StudentModel[]>(this.apiUrl);
  }

  getById(id: number): Observable<StudentModel> {
    return this.http.get<StudentModel>(`${this.apiUrl}/${id}`);
  }

  create(student: StudentModel): Observable<StudentModel> {
    return this.http.post<StudentModel>(this.apiUrl, student);
  }

  update(id: number, student: StudentModel): Observable<StudentModel> {
    return this.http.put<StudentModel>(`${this.apiUrl}/${id}`, student);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
  
}
