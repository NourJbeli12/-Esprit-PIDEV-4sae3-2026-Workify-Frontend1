import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MyProjectsService } from '../../../services/my-projects.service';
import { ApiProject } from '../../../models/my-project.model';
import { CreateOfferRequest, OffersService } from '../../../services/offers.service';

@Component({
  selector: 'app-open-projects',
  templateUrl: './open-projects.component.html',
  styleUrls: ['./open-projects.component.css']
})
export class OpenProjectsComponent implements OnInit {

  projects: ApiProject[] = [];
  filteredProjects: ApiProject[] = [];

  loading = true;
  error: string | null = null;
  successMessage: string | null = null;

  searchQuery = '';

  isOfferModalOpen = false;
  isSubmittingOffer = false;
  offerError: string | null = null;
  selectedProject: ApiProject | null = null;

  readonly staticFreelancerId = 1;
  private readonly projectImages: string[] = [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1400&q=80',
  ];

  readonly fallbackProjectImage =
    'https://picsum.photos/seed/workify-fallback/1400/700';

  offerPayload: CreateOfferRequest = {
    price: 0,
    deliveryTime: '7 days',
    description: '',
  };

  constructor(
    private projectService: MyProjectsService,
    private router: Router,
    private offersService: OffersService,
  ) {}

  ngOnInit(): void {
    this.loadOpenProjects();
  }

  loadOpenProjects(): void {
    this.loading = true;
    this.error = null;

    this.projectService.getAllProjects().subscribe({
      next: (data: ApiProject[]) => {

        // garder seulement les OPEN
        this.projects = data.filter(
          p => p.status?.toUpperCase() === 'OPEN'
        );

        this.filteredProjects = [...this.projects];
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading projects:', err);
        this.error = 'Failed to load projects';
        this.loading = false;
      }
    });
  }

  // 🔎 Search
  onSearchChange(value: string): void {
    this.searchQuery = value;
    const q = value?.toLowerCase().trim();

    if (!q) {
      this.filteredProjects = [...this.projects];
      return;
    }

    this.filteredProjects = this.projects.filter(project =>
      (project.title ?? '').toLowerCase().includes(q) ||
      (project.shortDescription ?? '').toLowerCase().includes(q) ||
      (project.category ?? '').toLowerCase().includes(q)
    );
  }

  viewDetails(id?: number): void {
    if (!id) return;
    this.router.navigate(['/projects', id]);
  }

  getProjectImage(projectId?: number | null): string {
    const safeId = projectId ?? 0;
    const index = Math.abs(safeId) % this.projectImages.length;
    return this.projectImages[index];
  }

  onProjectImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement | null;
    if (!imgElement) {
      return;
    }

    if (imgElement.src !== this.fallbackProjectImage) {
      imgElement.src = this.fallbackProjectImage;
    }
  }

  submitOffer(id?: number): void {
    if (!id) return;

    const project = this.projects.find((item) => item.id === id);
    if (!project) return;

    this.selectedProject = project;
    this.offerError = null;
    this.offerPayload = {
      price: 0,
      deliveryTime: '7 days',
      description: '',
    };
    this.isOfferModalOpen = true;
  }

  closeOfferModal(): void {
    this.isOfferModalOpen = false;
    this.isSubmittingOffer = false;
    this.offerError = null;
    this.selectedProject = null;
  }

  confirmSubmitOffer(): void {
    if (!this.selectedProject?.id) {
      this.offerError = 'Project is missing.';
      return;
    }

    if (!this.offerPayload.price || this.offerPayload.price <= 0) {
      this.offerError = 'Please enter a valid price.';
      return;
    }

    if (!this.offerPayload.deliveryTime.trim()) {
      this.offerError = 'Please provide delivery time.';
      return;
    }

    if (!this.offerPayload.description.trim()) {
      this.offerError = 'Please provide a description.';
      return;
    }

    this.offerError = null;
    this.isSubmittingOffer = true;

    this.offersService
      .createOfferForProject(this.selectedProject.id, this.staticFreelancerId, {
        price: this.offerPayload.price,
        deliveryTime: this.offerPayload.deliveryTime.trim(),
        description: this.offerPayload.description.trim(),
      })
      .subscribe({
        next: () => {
          this.successMessage = 'Offer submitted successfully.';
          this.closeOfferModal();
          setTimeout(() => {
            this.successMessage = null;
          }, 3000);
        },
        error: (err) => {
          console.error('Submit offer error:', err);
          this.offerError = 'Failed to submit offer. Please try again.';
          this.isSubmittingOffer = false;
        },
      });

  }
}