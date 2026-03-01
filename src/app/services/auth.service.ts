import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';

export type UserRole = 'client' | 'freelancer';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  role: UserRole;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly accessTokenKey = 'workify_access_token';
  private readonly refreshTokenKey = 'workify_refresh_token';
  private readonly roleKey = 'workify_role';

  private readonly staticUsers = [
    {
      email: 'client@workify.com',
      password: 'client123',
      role: 'client' as const,
    },
    {
      email: 'freelancer@workify.com',
      password: 'freelancer123',
      role: 'freelancer' as const,
    },
  ];

  private roleSubject = new BehaviorSubject<UserRole | null>(
    this.getStoredRole(),
  );
  readonly role$ = this.roleSubject.asObservable();

  login(payload: LoginRequest): Observable<LoginResponse> {
    const matchedUser = this.staticUsers.find(
      (user) =>
        user.email === payload.email && user.password === payload.password,
    );

    if (!matchedUser) {
      return throwError(() => ({
        error: {
          error: 'Invalid email or password.',
        },
      }));
    }

    const response: LoginResponse = {
      access_token: 'static-access-token',
      refresh_token: 'static-refresh-token',
      expires_in: 3600,
      role: matchedUser.role,
    };

    localStorage.setItem(this.accessTokenKey, response.access_token);
    localStorage.setItem(this.refreshTokenKey, response.refresh_token);
    localStorage.setItem(this.roleKey, response.role);
    this.roleSubject.next(response.role);

    return of(response);
  }

  logout(): Promise<void> {
    // Simulate API call for logout effect
    return new Promise((resolve) => {
      setTimeout(() => {
        localStorage.removeItem(this.accessTokenKey);
        localStorage.removeItem(this.refreshTokenKey);
        localStorage.removeItem(this.roleKey);
        this.roleSubject.next(null);
        resolve();
      }, 1000); // Simulate network delay
    });
  }

  isLoggedIn(): boolean {
    return Boolean(localStorage.getItem(this.accessTokenKey));
  }

  getCurrentRole(): UserRole | null {
    return this.roleSubject.value;
  }

  private getStoredRole(): UserRole | null {
    const role = localStorage.getItem(this.roleKey);
    if (role === 'client' || role === 'freelancer') {
      return role;
    }

    return null;
  }
}
