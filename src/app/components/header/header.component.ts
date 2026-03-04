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
  currentPath    = '';
  currentRole: UserRole | null = null;

  // ── Notifications ──────────────────────────────────────
  notifications: OfferNotification[]  = [];
  isNotificationsOpen                 = false;
  hasUnreadNotifications              = false;
  notificationCount                   = 0;
  logoutLoading                       = false;

  private readonly notificationClientId = 1;
  private roleSubscription?:        Subscription;
  private notificationSubscription?: Subscription;
  private allNotifSubscription?:    Subscription;
  private unreadSubscription?:      Subscription;

  constructor(
    private router: Router,
    private authService: AuthService,
    private notificationWebsocketService: OfferNotificationWebsocketService,
  ) {}

  ngOnInit(): void {
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        this.currentPath   = e.url;
        this.mobileMenuOpen = false;
      });

    this.currentPath = this.router.url;

    this.roleSubscription = this.authService.role$.subscribe((role) => {
      this.currentRole = role;
      this.handleRoleChange(role);
    });

    // ── Abonnement à la liste persistée ──────────────────
    this.allNotifSubscription =
      this.notificationWebsocketService.allNotifications$.subscribe((list) => {
        this.notifications = list;
      });

    // ── Abonnement au compteur non lus ───────────────────
    this.unreadSubscription =
      this.notificationWebsocketService.unreadCount$.subscribe((count) => {
        this.notificationCount      = count;
        this.hasUnreadNotifications = count > 0;
      });
  }

  ngOnDestroy(): void {
    this.roleSubscription?.unsubscribe();
    this.notificationSubscription?.unsubscribe();
    this.allNotifSubscription?.unsubscribe();
    this.unreadSubscription?.unsubscribe();
    this.notificationWebsocketService.disconnect();
  }

  // ── UI ─────────────────────────────────────────────────

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  toggleNotifications(): void {
    this.isNotificationsOpen = !this.isNotificationsOpen;
    if (this.isNotificationsOpen) {
      this.hasUnreadNotifications = false;
      this.notificationWebsocketService.markAllAsRead();
    }
  }

  closeNotifications(): void {
    this.isNotificationsOpen = false;
  }

  clearNotifications(): void {
    this.notificationWebsocketService.clearAll();
    this.isNotificationsOpen = false;
  }

  logout(): void {
    this.logoutLoading = true;
    this.authService.logout().then(() => {
      this.logoutLoading = false;
      this.router.navigate(['/']);
    });
  }

  // ── Getters ────────────────────────────────────────────

  get isLoggedIn(): boolean       { return this.authService.isLoggedIn(); }
  get isFreelancer(): boolean     { return this.currentRole === 'freelancer'; }
  get isClient(): boolean         { return this.currentRole === 'client'; }
  get canShowNotifications(): boolean { return this.isClient || this.isFreelancer; }
  get notificationsTitle(): string {
    return this.isFreelancer ? 'Project Notifications' : 'Offer Notifications';
  }

  isActive(path: string): boolean {
    if (path === '/' && this.currentPath === '/') return true;
    if (path === '/freelancers/subscription') return this.currentPath === '/freelancers/subscription';
    if (path === '/freelancers') return this.currentPath.startsWith('/freelancers') && !this.currentPath.includes('/subscription');
    if (path === '/my-projects') return this.currentPath.startsWith('/my-projects');
    if (path === '/my-offers')   return this.currentPath.startsWith('/my-offers');
    if (path === '/login')       return this.currentPath.startsWith('/login');
    if (path !== '/')            return this.currentPath.startsWith(path);
    return false;
  }

  // ── WebSocket ──────────────────────────────────────────

  private handleRoleChange(role: UserRole | null): void {
    if (role !== 'client' && role !== 'freelancer') {
      this.closeNotifications();
      this.hasUnreadNotifications = false;
      this.notificationSubscription?.unsubscribe();
      this.notificationSubscription = undefined;
      this.notificationWebsocketService.disconnect();
      return;
    }

    if (!this.notificationSubscription) {
      // Abonnement temps réel pour ouvrir le panel automatiquement
      this.notificationSubscription =
        this.notificationWebsocketService.notifications$.subscribe(() => {
          this.isNotificationsOpen = true;
        });
    }

    if (role === 'client') {
      this.notificationWebsocketService.connectToClientNotifications(
        this.notificationClientId,
      );
    } else {
      this.notificationWebsocketService.connectToFreelancerNotifications();
    }
  }
}