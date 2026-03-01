import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, UserRole } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly mockApiDelayMs = 1200;

  credentials = {
    email: '',
    password: '',
  };

  errorMessage = '';
  loading = false;
  showPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  useActor(role: UserRole): void {
    if (role === 'client') {
      this.credentials.email = 'client@workify.com';
      this.credentials.password = 'client123';
      return;
    }

    this.credentials.email = 'freelancer@workify.com';
    this.credentials.password = 'freelancer123';
  }

  signIn(): void {
    this.loading = true;
    this.errorMessage = '';

    setTimeout(() => {
      let finished = false;
      this.authService.login(this.credentials).subscribe({
        next: (response) => {
          finished = true;
          this.loading = false;
          this.redirectByRole(response.role);
        },
        error: (err) => {
          finished = true;
          this.loading = false;
          this.errorMessage =
            err?.error?.error || 'Sign in failed. Please retry.';
        },
        complete: () => {
          if (!finished) {
            this.loading = false;
          }
        },
      });
      // Fallback: hide loader after 10s if nothing happens
      setTimeout(() => {
        this.loading = false;
      }, 10000);
    }, this.mockApiDelayMs);
  }

  private redirectByRole(role: UserRole): void {
    if (role === 'freelancer') {
      this.router.navigate(['/my-offers']);
      return;
    }

    this.router.navigate(['/my-offers']);
  }
}
