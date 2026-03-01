import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService, UserRole } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit {
  mobileMenuOpen = false;
  currentPath = '';
  currentRole: UserRole | null = null;

  constructor(
    private router: Router,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    // Track current route
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentPath = event.url;
        this.mobileMenuOpen = false; // Close mobile menu on route change
      });

    // Set initial path
    this.currentPath = this.router.url;

    this.authService.role$.subscribe((role) => {
      this.currentRole = role;
    });
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get isFreelancer(): boolean {
    return this.currentRole === 'freelancer';
  }

  get isClient(): boolean {
    return this.currentRole === 'client';
  }

  logoutLoading = false;
  logout(): void {
    this.logoutLoading = true;
    this.authService.logout().then(() => {
      this.logoutLoading = false;
      this.router.navigate(['/']);
    });
  }

  isActive(path: string): boolean {
    // Exact match for home
    if (path === '/' && this.currentPath === '/') {
      return true;
    }

    // For subscription, check exact match
    if (path === '/freelancers/subscription') {
      return this.currentPath === '/freelancers/subscription';
    }

    // For freelancers, exclude subscription route
    if (path === '/freelancers') {
      return (
        this.currentPath.startsWith('/freelancers') &&
        !this.currentPath.includes('/subscription')
      );
    }

    // For my-projects
    if (path === '/my-projects') {
      return this.currentPath.startsWith('/my-projects');
    }

    // For my-offers
    if (path === '/my-offers') {
      return this.currentPath.startsWith('/my-offers');
    }

    if (path === '/login') {
      return this.currentPath.startsWith('/login');
    }

    // For other routes, check if current path starts with the route
    if (path !== '/') {
      return this.currentPath.startsWith(path);
    }

    return false;
  }
}
