import { Component, OnInit } from '@angular/core';
import { PackService } from '../../../services/pack.service';
import { Pack, UserType, DurationDisplay } from '../../../models/pack.model';

@Component({
  selector: 'app-freelancer-subscription',
  templateUrl: './freelancer-subscription.component.html',
  styleUrls: ['./freelancer-subscription.component.css']
})
export class FreelancerSubscriptionComponent implements OnInit {
  packs: Pack[] = [];
  loading = true;
  error = '';

  constructor(private packService: PackService) {}

  ngOnInit(): void {
    this.loadPacks();
  }

  loadPacks(): void {
    this.loading = true;
    this.packService.getPacksByUserType(UserType.FREELANCER).subscribe({
      next: (packs) => {
        this.packs = packs.sort((a, b) => a.price - b.price); // Trier par prix
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading packs:', err);
        this.error = 'Unable to load subscription plans';
        this.loading = false;
      }
    });
  }

  getDurationText(duration: string): string {
    return DurationDisplay[duration as keyof typeof DurationDisplay] || duration;
  }

  getMonthlyPrice(pack: Pack): number {
    const months = {
      'ONE_MONTH': 1,
      'THREE_MONTHS': 3,
      'SIX_MONTHS': 6,
      'ONE_YEAR': 12
    };
    return pack.price / (months[pack.duration] || 1);
  }

  isProfessional(pack: Pack): boolean {
    // Logique pour déterminer si c'est le pack "Most Popular"
    return pack.name.toLowerCase().includes('professional') || 
           pack.name.toLowerCase().includes('pro');
  }

  subscribe(pack: Pack): void {
    console.log('Subscribing to:', pack);
    // TODO: Implémenter la logique de souscription
    alert(`You selected: ${pack.name} - $${pack.price}`);
  }
}