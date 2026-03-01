import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UserProfileService } from 'src/app/core/services/user-profile.service';
import { UserProfile } from 'src/app/core/models/user-profile.model';

@Component({
  selector: 'app-freelancer-profile',
  standalone: false,
  templateUrl: './freelancer-profile.component.html',
  styleUrls: ['./freelancer-profile.component.scss']
})
export class FreelancerProfileComponent implements OnInit {
  freelancer: any;
  loading = true;
  error: string | null = null;
  reviews: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private userProfileService: UserProfileService
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadFreelancer(+id);
    } else {
      this.error = 'Freelancer not found';
      this.loading = false;
    }
  }

  loadFreelancer(id: number) {
    this.userProfileService.getFreelancerById(id).subscribe({
      next: (data) => {
        // Enchant data with mock fields for premium look
        this.freelancer = {
          ...data,
          title: data.title || 'Senior Full Stack Developer', // Fallback
          rating: 4.8, // Mock
          reviewsCount: 124, // Mock
          hourlyRate: data.hourlyRate || 85, // Fallback
          bio: data.bio || `Experienced software engineer with a passion for building scalable web applications. 
                Specialized in Angular and Spring Boot architectures. Committed to delivering high-quality 
                code and exceptional user experiences.`,
          location: data.location || 'Paris, France', // Fallback
          joinedDate: data.inscriptionDate ? new Date(data.inscriptionDate) : new Date(),
          languages: ['English', 'French', 'Spanish'], // Mock
          responseTime: '< 1 hour', // Mock
          successRate: 98, // Mock
          completedProjects: 45, // Mock
          avatar: this.userProfileService.getAvatarUrl(data.profilePicture),
          skills: data.competences?.map((c: any) => c.name) || []
        };

        // Generate dummy reviews
        this.reviews = [
          {
            author: 'Alice Smith',
            date: '2 months ago',
            rating: 5,
            comment: 'Excellent work! Delivered on time and exceeded expectations.'
          },
          {
            author: 'John Doe',
            date: '3 months ago',
            rating: 5,
            comment: 'Great communication and technical skills. Highly recommended.'
          },
          {
            author: 'Tech Corp Inc.',
            date: '5 months ago',
            rating: 4,
            comment: 'Very professional. Solved our complex backend issues efficiently.'
          }
        ];

        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load freelancer', err);
        this.error = 'Failed to load freelancer profile.';
        this.loading = false;
      }
    });
  }

  getStars(rating: number): number[] {
    return Array(Math.round(rating)).fill(0);
  }

  getEmptyStars(rating: number): number[] {
    return Array(5 - Math.round(rating)).fill(0);
  }
}
