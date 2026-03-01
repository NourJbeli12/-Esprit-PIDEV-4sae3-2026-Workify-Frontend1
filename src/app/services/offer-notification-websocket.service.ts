import { Injectable } from '@angular/core';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import { Observable, Subject } from 'rxjs';
import SockJS from 'sockjs-client';
import { OfferNotification } from '../models/offer-notification.model';

@Injectable({
  providedIn: 'root',
})
export class OfferNotificationWebsocketService {
  private readonly socketUrl = 'http://localhost:8082/ws-notifications-sockjs';

  private client: Client | null = null;
  private topicSubscription: StompSubscription | null = null;
  private topic: string | null = null;

  private readonly notificationSubject = new Subject<OfferNotification>();
  readonly notifications$: Observable<OfferNotification> =
    this.notificationSubject.asObservable();

  connectToClientNotifications(clientId: number): void {
    this.connectToTopic(`/topic/client-${clientId}-notifications`);
  }

  connectToFreelancerNotifications(): void {
    this.connectToTopic('/topic/freelancers');
  }

  private connectToTopic(nextTopic: string): void {

    if (!this.client) {
      this.initializeClient();
    }

    this.topic = nextTopic;

    if (this.client?.connected) {
      this.subscribeToTopic(nextTopic);
      return;
    }

    if (!this.client?.active) {
      this.client?.activate();
    }
  }

  disconnect(): void {
    this.topicSubscription?.unsubscribe();
    this.topicSubscription = null;
    this.client?.deactivate();
    this.client = null;
  }

  private initializeClient(): void {
    this.client = new Client({
      webSocketFactory: () => new SockJS(this.socketUrl),
      reconnectDelay: 5000,
      debug: () => undefined,
    });

    this.client.onConnect = () => {
      if (this.topic) {
        this.subscribeToTopic(this.topic);
      }
    };

    this.client.onStompError = (frame) => {
      console.error('STOMP error:', frame.headers['message'], frame.body);
    };

    this.client.onWebSocketError = (event) => {
      console.error('WebSocket error:', event);
    };
  }

  private subscribeToTopic(topic: string): void {
    if (!this.client?.connected) {
      return;
    }

    this.topicSubscription?.unsubscribe();
    this.topicSubscription = this.client.subscribe(topic, (message: IMessage) => {
      this.notificationSubject.next(this.parsePayload(message.body));
    });
  }

  private parsePayload(payload: string): OfferNotification {
    try {
      const parsed = JSON.parse(payload) as Record<string, unknown>;
      const title = this.pickString(parsed, ['title', 'titre']);
      const message = this.pickString(parsed, ['message', 'content', 'description']);

      const offerId = this.pickNumber(parsed, ['offerId', 'offreId']);
      const projectId = this.pickNumber(parsed, ['projectId', 'projetId', 'id']);
      let projectTitle = this.pickString(parsed, [
        'projectTitle',
        'projetTitre',
        'projectName',
      ]);
      let freelancerName = this.pickString(parsed, [
        'freelancerName',
        'nomFreelancer',
        'freelancer',
      ]);
      let clientName = this.pickString(parsed, ['clientName', 'nomClient', 'client']);
      let price = this.pickNumber(parsed, ['price', 'amount', 'montant']);

      if (message) {
        projectTitle = projectTitle ?? this.extractProjectTitle(message);
        freelancerName = freelancerName ?? this.extractFreelancerName(message);
        clientName = clientName ?? this.extractClientName(message);
        price = price ?? this.extractPrice(message);
      }

      return {
        type: this.pickString(parsed, ['type']) || undefined,
        title: title || undefined,
        offerId: offerId ?? undefined,
        projectId: projectId ?? undefined,
        projectTitle: projectTitle || undefined,
        freelancerName: freelancerName || undefined,
        clientName: clientName || undefined,
        price: price ?? undefined,
        message: message || undefined,
        createdAt: this.pickString(parsed, ['createdAt', 'timestamp']) || undefined,
      };
    } catch {
      return { message: payload };
    }
  }

  private pickString(
    source: Record<string, unknown>,
    keys: string[],
  ): string | null {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === 'string' && value.trim()) {
        return value;
      }
    }

    return null;
  }

  private pickNumber(
    source: Record<string, unknown>,
    keys: string[],
  ): number | null {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === 'number' && !Number.isNaN(value)) {
        return value;
      }

      if (typeof value === 'string') {
        const parsed = Number(value);
        if (!Number.isNaN(parsed)) {
          return parsed;
        }
      }
    }

    return null;
  }

  private extractProjectTitle(message: string): string | null {
    const guillemetMatch = message.match(/[«"]\s*([^»"]+)\s*[»"]/i);
    if (guillemetMatch?.[1]) {
      return guillemetMatch[1].trim();
    }

    const fallbackMatch = message.match(/projet\s+([^\.!,]+)/i);
    return fallbackMatch?.[1]?.trim() || null;
  }

  private extractFreelancerName(message: string): string | null {
    const match = message.match(/^\s*(.+?)\s+a\s+soumis\s+une\s+offre/i);
    return match?.[1]?.trim() || null;
  }

  private extractClientName(message: string): string | null {
    const match = message.match(/^\s*(.+?)\s+a\s+(créé|publié|posté)\s+/i);
    return match?.[1]?.trim() || null;
  }

  private extractPrice(message: string): number | null {
    const match = message.match(/offre\s+de\s+([\d\s.,]+)\s*(tnd|dt|€|\$)?/i);
    if (!match?.[1]) {
      return null;
    }

    const normalized = match[1].replace(/\s/g, '').replace(',', '.');
    const parsed = Number(normalized);
    return Number.isNaN(parsed) ? null : parsed;
  }
}
