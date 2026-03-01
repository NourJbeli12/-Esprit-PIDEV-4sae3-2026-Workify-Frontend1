import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserProfileService } from '../../core/services/user-profile.service';
import type { UserProfile, CompetenceDto } from '../../core/models/user-profile.model';

import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  profile: UserProfile | null = null;
  loading = true;
  error: string | null = null;
  editForm!: FormGroup;
  editing = false;
  saving = false;
  avatarUploading = false;
  newCompetence = '';
  addingCompetence = false;

  constructor(
    private profileService: UserProfileService,
    private fb: FormBuilder,
  ) { }

  ngOnInit(): void {
    this.editForm = this.fb.group({
      firstName: ['', [Validators.maxLength(100)]],
      lastName: ['', [Validators.maxLength(100)]],
      phone: ['', [Validators.maxLength(30)]],
      rib: ['', [Validators.maxLength(100)]],
    });
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading = true;
    this.error = null;
    this.profileService.getMe().subscribe({
      next: (p) => {
        this.profile = p;
        this.editForm.patchValue({
          firstName: p.firstName ?? '',
          lastName: p.lastName ?? '',
          phone: p.phone ?? '',
          rib: p.rib ?? '',
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message || 'Unable to load profile';
        this.loading = false;
      },
    });
  }

  get avatarUrl(): string | null {
    if (!this.profile?.profilePicture) return null;
    return this.profileService.getAvatarUrl(this.profile.profilePicture);
  }

  toggleEdit(): void {
    this.editing = !this.editing;
  }

  saveProfile(): void {
    if (!this.profile || this.editForm.invalid) return;
    this.saving = true;
    this.profileService.updateMe(this.editForm.value).subscribe({
      next: (p) => {
        this.profile = p;
        this.editing = false;
        this.saving = false;
      },
      error: () => {
        this.saving = false;
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    this.avatarUploading = true;
    this.profileService.uploadAvatar(file).subscribe({
      next: (p) => {
        this.profile = p;
        this.avatarUploading = false;
        input.value = '';
      },
      error: () => {
        this.avatarUploading = false;
      },
    });
  }

  addCompetence(): void {
    const name = this.newCompetence?.trim();
    if (!name || this.addingCompetence) return;
    this.addingCompetence = true;
    this.profileService.addCompetence(name).subscribe({
      next: (c) => {
        if (this.profile) {
          this.profile = {
            ...this.profile,
            competences: [...this.profile.competences, c],
          };
        }
        this.newCompetence = '';
        this.addingCompetence = false;
      },
      error: () => {
        this.addingCompetence = false;
      },
    });
  }

  removeCompetence(c: CompetenceDto): void {
    if (!this.profile) return;
    this.profileService.removeCompetence(c.id).subscribe({
      next: () => {
        this.profile = {
          ...this.profile!,
          competences: this.profile!.competences.filter((x) => x.id !== c.id),
        };
      },
    });
  }
}
