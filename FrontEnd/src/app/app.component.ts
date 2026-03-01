import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from './core/services/auth.service';

@Component({
  standalone: false,
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'workify';
  mobileMenuOpen = false;
  learningMenuOpen = false;
  currentPath = '';

  constructor(
    private router: Router,
    public auth: AuthService,
  ) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.currentPath = event.url;
      this.mobileMenuOpen = false;
    });
  }

  isActive(path: string): boolean {
    if (path === '/') {
      return this.currentPath === '/';
    }
    return this.currentPath.startsWith(path);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  toggleLearningMenu(): void {
    this.learningMenuOpen = !this.learningMenuOpen;
  }

  logout(): void {
    this.auth.logout();
  }
}
