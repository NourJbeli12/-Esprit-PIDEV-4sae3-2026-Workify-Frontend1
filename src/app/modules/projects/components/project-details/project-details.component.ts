import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Project, freelancers, Freelancer } from '../../../../data/mockData';
import { MyProjectsService } from '../../../../services/my-projects.service';
import { ApiProject } from '../../../../models/my-project.model';

@Component({
  selector: 'app-project-details',
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.css']
})
export class ProjectDetailsComponent implements OnInit {
  project: Project | null = null;
  projectId: string = '';
  recommendedFreelancers: (Freelancer & { matchScore: number })[] = [];
  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private myProjectsService: MyProjectsService,
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.projectId = params['id'];
      const id = Number(this.projectId);

      if (!id || Number.isNaN(id)) {
        this.loading = false;
        this.project = null;
        this.error = 'Invalid project ID.';
        return;
      }

      this.fetchProjectById(id);
    });
  }

  private fetchProjectById(id: number): void {
    this.loading = true;
    this.error = null;
    this.project = null;

    this.myProjectsService.getProjectById(id).subscribe({
      next: (apiProject) => {
        this.project = this.mapApiProjectToViewModel(apiProject);
        this.loadRecommendedFreelancers();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading project details:', err);
        this.project = null;
        this.error = 'Project not found';
        this.loading = false;
      },
    });
  }

  private mapApiProjectToViewModel(apiProject: ApiProject): Project {
    const description =
      apiProject.detailedDescription ||
      apiProject.shortDescription ||
      'No description provided.';

    const budgetValue = apiProject.budget ?? 0;
    const normalizedBudget = budgetValue > 0 ? budgetValue : 1000;

    return {
      id: String(apiProject.id),
      title: apiProject.title?.trim() || `Project #${apiProject.id}`,
      description,
      skills: this.extractSkills(apiProject),
      budget: {
        min: normalizedBudget,
        max: normalizedBudget,
      },
      duration: apiProject.estimatedDuration
        ? `${apiProject.estimatedDuration} days`
        : 'Flexible',
      proposals: 0,
      category: apiProject.category || 'General',
      postedDate: apiProject.createdAt || new Date().toISOString(),
      client: {
        name: apiProject.clientName || 'Client',
        rating: 4.8,
        projectsPosted: 0,
      },
    };
  }

  private extractSkills(apiProject: ApiProject): string[] {
    const categorySkills = this.skillsByCategory(apiProject.category || '');
    if (categorySkills.length > 0) {
      return categorySkills;
    }

    const text = `${apiProject.title || ''} ${apiProject.detailedDescription || ''}`;
    const tokenized = text
      .split(/[^a-zA-Z0-9+#.]+/)
      .map((token) => token.trim())
      .filter((token) => token.length > 2);

    const unique = Array.from(new Set(tokenized));
    return unique.slice(0, 6).length > 0
      ? unique.slice(0, 6)
      : ['Communication', 'Problem Solving'];
  }

  private skillsByCategory(category: string): string[] {
    const normalized = category.toUpperCase();
    const categoryMap: Record<string, string[]> = {
      APPLICATION_MOBILE: ['Flutter', 'React Native', 'Android', 'iOS'],
      SITE_WEB: ['Angular', 'React', 'Node.js', 'REST API'],
      ECOMMERCE: ['Shopify', 'WooCommerce', 'Stripe', 'SEO'],
      DEVELOPPEMENT_SPECIFIQUE: ['Java', 'Spring Boot', 'Architecture', 'Testing'],
      DESIGN_GRAPHISME: ['Figma', 'UI/UX', 'Adobe XD', 'Branding'],
      MARKETING: ['Social Media', 'Analytics', 'Content', 'Ads'],
      VIDEO: ['Premiere Pro', 'After Effects', 'Editing', 'Motion'],
      FORMATION: ['Coaching', 'Curriculum', 'Mentoring', 'Presentation'],
    };

    return categoryMap[normalized] || [];
  }

  loadRecommendedFreelancers(): void {
    // Generate match scores based on skill matching
    this.recommendedFreelancers = freelancers.slice(0, 3).map(freelancer => {
      // Calculate match score based on skills overlap
      const projectSkills = this.project?.skills || [];
      const matchingSkills = freelancer.skills.filter(skill => 
        projectSkills.some(ps => ps.toLowerCase().includes(skill.toLowerCase()) || 
                                 skill.toLowerCase().includes(ps.toLowerCase()))
      );
      
      // Base score + bonus for matching skills
      let matchScore = 75 + Math.floor(Math.random() * 15);
      matchScore += matchingSkills.length * 5;
      matchScore = Math.min(matchScore, 99); // Cap at 99%
      
      return {
        ...freelancer,
        matchScore
      };
    }).sort((a, b) => b.matchScore - a.matchScore); // Sort by match score
  }

  goBack(): void {
    this.router.navigate(['/projects']);
  }

  formatDate(dateString: string): string {
    if (!dateString) {
      return 'N/A';
    }

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
      return 'N/A';
    }

    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  viewFreelancerProfile(freelancerId: string): void {
    // Navigate to freelancer profile (to be implemented)
    console.log('View freelancer:', freelancerId);
  }

  inviteFreelancer(freelancerId: string): void {
    // Invite freelancer to project (to be implemented)
    console.log('Invite freelancer:', freelancerId);
  }
}