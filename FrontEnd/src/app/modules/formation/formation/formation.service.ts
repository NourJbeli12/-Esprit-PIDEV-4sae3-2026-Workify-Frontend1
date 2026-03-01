import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export enum Domain {
  IT = 'IT',
  MARKETING = 'MARKETING',
  DESIGN_CREATION = 'DESIGN_CREATION',
  SECURITY_NETWORK = 'SECURITY_NETWORK'
}

export enum EnrollmentStatus {
  ENROLLED = 'ENROLLED',
  COMPLETED = 'COMPLETED'
}

export enum Status {
  ONLINE = 'ONLINE',
  ON_SITE = 'ON_SITE'
}

export interface Formation {
  id?: number;
  title: string;
  description: string;
  field: Domain;
  level?: number;
  status: Status;
  idPackFk?: number;
  period?: string;
  googleMeetLink?: string;
}

export interface Chapter {
  id?: number;
  title: string;
  position?: number;
  formationId: number;
}

export interface Lesson {
  id?: number;
  title: string;
  content: string;
  videoUrl?: string;
  position?: number;
  chapterId: number;
}

export interface Enrollment {
  id?: number;
  userId: string;
  formation: Formation;
  status: EnrollmentStatus;
  enrolledAt: string;
  completedAt?: string;
  progress: number;
  completedLessonIds: number[];
}

export interface Certificate {
  id?: number;
  userId: string;
  formation: Formation;
  dateObtained: string;
}

@Injectable({
  providedIn: 'root'
})
export class FormationService {
  private apiUrl = `${environment.formationApiUrl}/api/formations`;
  private certUrl = `${environment.formationApiUrl}/api/certificates`;
  private chapterUrl = `${environment.formationApiUrl}/api/chapters`;
  private lessonUrl = `${environment.formationApiUrl}/api/lessons`;
  private enrollmentUrl = `${environment.formationApiUrl}/api/enrollments`;

  constructor(private http: HttpClient) { }

  // Formation Endpoints
  getFormations(): Observable<Formation[]> {
    return this.http.get<Formation[]>(this.apiUrl);
  }

  getFormationById(id: number): Observable<Formation> {
    return this.http.get<Formation>(`${this.apiUrl}/${id}`);
  }

  createFormation(formation: Formation): Observable<Formation> {
    return this.http.post<Formation>(this.apiUrl, formation);
  }

  updateFormation(id: number, formation: Formation): Observable<Formation> {
    return this.http.put<Formation>(`${this.apiUrl}/${id}`, formation);
  }

  deleteFormation(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Chapter Endpoints
  getChapters(formationId: number): Observable<Chapter[]> {
    return this.http.get<Chapter[]>(`${this.chapterUrl}/formation/${formationId}`);
  }

  createChapter(chapter: Chapter): Observable<Chapter> {
    return this.http.post<Chapter>(this.chapterUrl, chapter);
  }

  updateChapter(id: number, chapter: Chapter): Observable<Chapter> {
    return this.http.put<Chapter>(`${this.chapterUrl}/${id}`, chapter);
  }

  deleteChapter(id: number): Observable<void> {
    return this.http.delete<void>(`${this.chapterUrl}/${id}`);
  }

  // Lesson Endpoints
  getLessons(chapterId: number): Observable<Lesson[]> {
    return this.http.get<Lesson[]>(`${this.lessonUrl}/chapter/${chapterId}`);
  }

  createLesson(lesson: Lesson): Observable<Lesson> {
    return this.http.post<Lesson>(this.lessonUrl, lesson);
  }

  updateLesson(id: number, lesson: Lesson): Observable<Lesson> {
    return this.http.put<Lesson>(`${this.lessonUrl}/${id}`, lesson);
  }

  deleteLesson(id: number): Observable<void> {
    return this.http.delete<void>(`${this.lessonUrl}/${id}`);
  }

  // Enrollment & Progress Endpoints
  enroll(formationId: number): Observable<Enrollment> {
    return this.http.post<Enrollment>(`${this.enrollmentUrl}/formation/${formationId}`, {});
  }

  checkEnrollment(formationId: number): Observable<Enrollment> {
    return this.http.get<Enrollment>(`${this.enrollmentUrl}/formation/${formationId}`);
  }

  getMyEnrollments(): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.enrollmentUrl}/my`);
  }

  completeLesson(lessonId: number): Observable<void> {
    return this.http.post<void>(`${this.enrollmentUrl}/lesson/${lessonId}/complete`, {});
  }

  // Certificate Endpoints
  getUserCertificates(userId: string): Observable<Certificate[]> {
    return this.http.get<Certificate[]>(`${this.certUrl}/user/${userId}`);
  }

  issueCertificate(userId: string, formationId: number): Observable<Certificate> {
    return this.http.post<Certificate>(this.certUrl, { userId, formationId });
  }
}
