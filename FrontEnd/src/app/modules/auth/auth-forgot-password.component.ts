import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { finalize } from 'rxjs/operators';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, HttpClientModule],
  selector: 'app-auth-forgot-password',
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
      <!-- Background Decorative Elements -->
      <div class="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div class="absolute -top-24 -left-24 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-float"></div>
        <div class="absolute -bottom-24 -right-24 w-96 h-96 bg-secondary-500/10 rounded-full blur-3xl animate-float" style="animation-delay: -2s"></div>
      </div>

      <div class="w-full max-w-md p-4 animate-slide-up">
        <div class="bg-white/80 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl overflow-hidden p-8 md:p-10">
          <!-- Logo/Header -->
          <div class="text-center mb-8">
            <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white shadow-lg mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
            </div>
            <h1 class="text-3xl font-bold text-slate-900 mb-2">Forgot Password?</h1>
            <p class="text-slate-500">Enter your email and we'll send you instructions to reset your password.</p>
          </div>

          <div *ngIf="successMessage" class="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-2xl animate-fade-in text-center">
            {{ successMessage }}
          </div>

          <div *ngIf="errorMessage" class="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl animate-fade-in text-center">
            {{ errorMessage }}
          </div>

          <form *ngIf="!successMessage" [formGroup]="forgotForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <div class="space-y-2">
              <label class="block text-sm font-semibold text-slate-700 ml-1">Email Address</label>
              <div class="relative group">
                <input
                  type="email"
                  formControlName="email"
                  class="w-full px-5 py-3.5 bg-slate-100 border-2 border-transparent rounded-2xl focus:bg-white focus:border-primary-500 transition-all outline-none text-slate-900 placeholder:text-slate-400"
                  placeholder="name@example.com"
                />
                <div class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
              </div>
            </div>

            <button
              type="submit"
              [disabled]="forgotForm.invalid || loading"
              class="w-full py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-bold rounded-2xl shadow-lg shadow-primary-500/25 hover:shadow-primary-500/35 hover:from-primary-700 hover:to-primary-800 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {{ loading ? 'Sending...' : 'Send Reset Link' }}
            </button>
          </form>

          <div class="mt-8 pt-8 border-t border-slate-100 text-center">
            <p class="text-slate-500">
              Remember your password? 
              <a routerLink="/auth/login" class="text-primary-600 font-bold hover:text-primary-700 ml-1">Back to Sign In</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AuthForgotPasswordComponent {
  forgotForm: FormGroup;
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  onSubmit(): void {
    if (this.forgotForm.invalid) return;
    this.loading = true;
    this.errorMessage = null;

    this.http.post(`${environment.apiBaseUrl}/api/auth/forgot-password`, {
      email: this.forgotForm.get('email')?.value
    }).pipe(
      finalize(() => this.loading = false)
    ).subscribe({
      next: (res: any) => {
        this.successMessage = res.message;
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'An error occurred. Please try again.';
      }
    });
  }
}
