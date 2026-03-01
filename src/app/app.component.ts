import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  title = 'workifyFrantOffice';
  showFooter = true;
  isLoginPage = false;

  constructor(
    private router: Router,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    // Scroll to top on every route change
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.updateFooterVisibility(event.urlAfterRedirects);
        this.isLoginPage = event.urlAfterRedirects.startsWith('/login');

        // Smooth scroll to top
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: 'smooth',
        });
      });

    this.authService.role$.subscribe(() => {
      this.updateFooterVisibility(this.router.url);
    });

    this.updateFooterVisibility(this.router.url);
    this.isLoginPage = this.router.url.startsWith('/login');
  }

  private updateFooterVisibility(url: string): void {
    const isChatbotRoute = url.startsWith('/chatbot');
    this.showFooter = !isChatbotRoute && !this.authService.isLoggedIn();
  }
}
