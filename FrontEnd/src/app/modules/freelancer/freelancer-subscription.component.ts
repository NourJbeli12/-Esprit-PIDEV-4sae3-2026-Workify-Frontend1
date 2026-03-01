import { Component, OnInit } from '@angular/core';
import { Plan, plans } from './data/subscription-mock-data';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserProfileService } from 'src/app/core/services/user-profile.service';

type PaymentMethod = 'online' | 'bank-transfer' | 'cash-deposit' | null;
type Step = 'profile' | 'plans';

@Component({
  standalone: false,
  selector: 'app-freelancer-subscription',
  templateUrl: './freelancer-subscription.component.html',
  styleUrls: ['./freelancer-subscription.component.scss']
})
export class FreelancerSubscriptionComponent implements OnInit {
  plans = plans;
  selectedPlan: Plan | null = null;
  paymentMethod: PaymentMethod = null;
  showPaymentModal = false;

  step: Step = 'profile';
  profileForm: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private userProfileService: UserProfileService
  ) {
    this.profileForm = this.fb.group({
      title: ['', Validators.required],
      bio: ['', [Validators.required, Validators.minLength(50)]],
      hourlyRate: [null, [Validators.required, Validators.min(1)]],
      location: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    // Optionally pre-fill if data exists
    this.userProfileService.getMe().subscribe({
      next: (user) => {
        this.profileForm.patchValue({
          title: user.title,
          bio: user.bio,
          hourlyRate: user.hourlyRate,
          location: user.location
        });
      },
      error: (err) => {
        // If 401, user might not be logged in. 
        // We can either redirect to login or just let them fill the form (but save will fail if not auth)
        // For now, just log it. The guard should ideally protect this route if auth is required.
        console.warn('User not logged in or failed to fetch profile', err);
      }
    });
  }

  submitProfile(): void {
    if (this.profileForm.invalid) return;

    this.loading = true;
    this.userProfileService.updateMe(this.profileForm.value).subscribe({
      next: () => {
        this.loading = false;
        this.step = 'plans';
      },
      error: (err) => {
        console.error('Failed to update profile', err);
        this.loading = false;
        // Handle error (show toast etc)
      }
    });
  }

  handleSelectPlan(plan: Plan): void {
    this.selectedPlan = plan;
    this.showPaymentModal = true;
    this.paymentMethod = null;
  }

  handleCloseModal(): void {
    this.showPaymentModal = false;
    this.paymentMethod = null;
  }

  selectPaymentMethod(method: PaymentMethod): void {
    this.paymentMethod = method;
  }

  backToPaymentMethods(): void {
    this.paymentMethod = null;
  }
}
