import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: false,
  selector: 'app-auth-register',
  templateUrl: './auth-register.component.html',
})
export class AuthRegisterComponent implements OnInit {
  currentStep = 1;
  registerForm!: FormGroup;
  isExtracting = false;
  isSubmitting = false;
  error: string | null = null;
  extractedCompetences: string[] = [];
  avatarFile: File | null = null;
  showPassword = false;

  roles = [
    { value: 'FREELANCER', label: 'Freelancer', icon: '👤' },
    { value: 'CLIENT', label: 'Client', icon: '💼' },
    { value: 'PARTNER', label: 'Partner', icon: '🤝' },
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      role: ['FREELANCER', Validators.required],
      phone: [''],
      competences: [[]],
    });
  }

  newCompetence = '';
  editingIndex: number | null = null;
  editingValue = '';

  nextStep(): void {
    if (this.currentStep === 1) {
      if (this.registerForm.invalid) return;

      const email = this.registerForm.get('email')?.value;
      const role = this.registerForm.get('role')?.value;

      this.isSubmitting = true;
      this.error = null;

      this.authService.checkEmail(email).subscribe({
        next: (res) => {
          this.isSubmitting = false;
          if (res.exists) {
            this.error = "A user with this email already exists.";
          } else {
            this.error = null;
            if (role === 'CLIENT') {
              this.currentStep = 3; // Skip CV upload for clients
            } else {
              this.currentStep++;
            }
          }
        },
        error: (err) => {
          this.isSubmitting = false;
          this.error = "Unable to verify email. Please try again.";
        }
      });
      return;
    }

    if (this.currentStep < 3) {
      this.currentStep++;
    }
  }

  prevStep(): void {
    const role = this.registerForm.get('role')?.value;
    if (this.currentStep === 3 && role === 'CLIENT') {
      this.currentStep = 1; // Go back to step 1 for clients
    } else if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.avatarFile = input.files[0];
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || file.type !== 'application/pdf') {
      this.error = 'Please select a PDF file.';
      return;
    }

    this.isExtracting = true;
    this.error = null;
    const role = this.registerForm.get('role')?.value;
    this.authService.extractCompetences(file, role).subscribe({
      next: (competences) => {
        this.extractedCompetences = competences;
        this.registerForm.patchValue({ competences });
        this.isExtracting = false;
        this.nextStep(); // Move to review step after extraction
      },
      error: (err) => {
        this.error = "Error analyzing CV. You can continue manually.";
        this.isExtracting = false;
      },
    });
  }

  addCompetence(): void {
    if (this.newCompetence.trim()) {
      this.extractedCompetences.push(this.newCompetence.trim());
      this.registerForm.patchValue({ competences: this.extractedCompetences });
      this.newCompetence = '';
    }
  }

  removeCompetence(index: number): void {
    this.extractedCompetences.splice(index, 1);
    this.registerForm.patchValue({ competences: this.extractedCompetences });
  }

  startEdit(index: number): void {
    this.editingIndex = index;
    this.editingValue = this.extractedCompetences[index];
  }

  saveEdit(): void {
    if (this.editingIndex !== null && this.editingValue.trim()) {
      this.extractedCompetences[this.editingIndex] = this.editingValue.trim();
      this.registerForm.patchValue({ competences: this.extractedCompetences });
      this.editingIndex = null;
      this.editingValue = '';
    }
  }

  cancelEdit(): void {
    this.editingIndex = null;
    this.editingValue = '';
  }

  onSubmit(): void {
    if (this.registerForm.invalid) return;
    this.isSubmitting = true;
    this.error = null;

    this.authService.registerUser(this.registerForm.value, this.avatarFile).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/auth/login'], { queryParams: { registered: true } });
      },
      error: (err) => {
        this.error = err?.error?.message || 'An error occurred during registration.';
        this.isSubmitting = false;
      },
    });
  }
}
