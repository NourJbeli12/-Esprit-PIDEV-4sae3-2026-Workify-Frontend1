import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService, UserRole } from '../../services/auth.service';
import { OfferNotificationWebsocketService } from '../../services/offer-notification-websocket.service';
import { OfferNotification } from '../../models/offer-notification.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit, OnDestroy {
  mobileMenuOpen = false;
  currentPath = '';
  currentRole: UserRole | null = null;
  notifications: OfferNotification[] = [];
  isNotificationsOpen = false;
  hasUnreadNotifications = false;

  private readonly notificationClientId = 1;
  private roleSubscription?: Subscription;
  private notificationSubscription?: Subscription;

  constructor(
    private router: Router,
    private authService: AuthService,
    private notificationWebsocketService: OfferNotificationWebsocketService,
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

    this.roleSubscription = this.authService.role$.subscribe((role) => {
      this.currentRole = role;
      this.handleRoleChange(role);
    });
  }

  ngOnDestroy(): void {
    this.roleSubscription?.unsubscribe();
    this.notificationSubscription?.unsubscribe();
    this.notificationWebsocketService.disconnect();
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

  get canShowNotifications(): boolean {
    return this.isClient || this.isFreelancer;
  }

  get notificationsTitle(): string {
    return this.isFreelancer ? 'Project Notifications' : 'Offer Notifications';
  }

  get notificationCount(): number {
    return this.notifications.length;
  }

  toggleNotifications(): void {
    this.isNotificationsOpen = !this.isNotificationsOpen;
    if (this.isNotificationsOpen) {
      this.hasUnreadNotifications = false;
    }
  }

  closeNotifications(): void {
    this.isNotificationsOpen = false;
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

  private handleRoleChange(role: UserRole | null): void {
    if (role !== 'client' && role !== 'freelancer') {
      this.closeNotifications();
      this.notifications = [];
      this.hasUnreadNotifications = false;
      this.notificationSubscription?.unsubscribe();
      this.notificationSubscription = undefined;
      this.notificationWebsocketService.disconnect();
      return;
    }

    if (!this.notificationSubscription) {
      this.notificationSubscription =
        this.notificationWebsocketService.notifications$.subscribe(
          (notification) => {
            this.notifications = [notification, ...this.notifications].slice(0, 20);
            this.hasUnreadNotifications = true;
            this.isNotificationsOpen = true;
          },
        );
    }

    if (role === 'client') {
      this.notificationWebsocketService.connectToClientNotifications(
        this.notificationClientId,
      );
      return;
    }

    this.notificationWebsocketService.connectToFreelancerNotifications();
  }
}
