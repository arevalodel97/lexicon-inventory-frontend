import { Injectable } from '@angular/core';
import { Client, IFrame, Message, StompSubscription } from '@stomp/stompjs';
import type { RealtimeEventEnvelope } from 'api-contracts';
import { BehaviorSubject, Observable } from 'rxjs';
import type {
  ConnectionStatus,
  RealtimeConfig,
  SubscriptionHandle,
  TopicHandler,
} from '../domain/realtime.types';
import { DEFAULT_RECONNECT_DELAY, DEFAULT_MAX_RECONNECT_ATTEMPTS } from '../domain/realtime.types';

@Injectable({ providedIn: 'root' })
export class RealtimeClient {
  private client: Client | null = null;
  private readonly subscriptions = new Map<string, StompSubscription>();
  private readonly statusSubject = new BehaviorSubject<ConnectionStatus>('DISCONNECTED');
  private config: RealtimeConfig = {
    wsEndpoint: 'http://localhost:8080/ws',
  };
  private reconnectAttempts = 0;
  private shouldReconnect = true;

  readonly status$: Observable<ConnectionStatus> = this.statusSubject.asObservable();

  get status(): ConnectionStatus {
    return this.statusSubject.value;
  }

  configure(config: Partial<RealtimeConfig>): void {
    this.config = { ...this.config, ...config };
  }

  connect(token?: string): void {
    if (this.client && this.status === 'CONNECTED') return;

    if (this.client) {
      this.client.deactivate();
    }

    this.shouldReconnect = true;
    this.statusSubject.next('CONNECTING');

    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    this.client = new Client({
      brokerURL: this.config.wsEndpoint,
      connectHeaders: headers,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      reconnectDelay: this.config.reconnectDelay ?? DEFAULT_RECONNECT_DELAY,
      maxWebSocketChunkSize: 16 * 1024,
    });

    this.client.onConnect = (_frame: IFrame) => {
      this.reconnectAttempts = 0;
      this.statusSubject.next('CONNECTED');
    };

    this.client.onStompError = (_frame: IFrame) => {
      this.statusSubject.next('ERROR');
      this.handleReconnect();
    };

    this.client.onWebSocketClose = () => {
      this.statusSubject.next('DISCONNECTED');
      this.handleReconnect();
    };

    this.client.activate();
  }

  subscribe<TPayload = Record<string, unknown>>(
    topic: string,
    handler: TopicHandler<TPayload>
  ): SubscriptionHandle {
    if (!this.client || this.status !== 'CONNECTED') {
      console.warn(`[Realtime] Cannot subscribe to ${topic}: not connected`);
      return { unsubscribe: () => {} };
    }

    const subscription = this.client.subscribe(topic, (message: Message) => {
      try {
        const envelope: RealtimeEventEnvelope<TPayload> = JSON.parse(message.body);
        handler(envelope);
      } catch {
        console.warn(`[Realtime] Failed to parse message from ${topic}`);
      }
    });

    this.subscriptions.set(topic, subscription);

    return {
      unsubscribe: () => {
        subscription.unsubscribe();
        this.subscriptions.delete(topic);
      },
    };
  }

  disconnect(): void {
    this.shouldReconnect = false;
    this.unsubscribeAll();
    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }
    this.statusSubject.next('DISCONNECTED');
  }

  unsubscribeAll(): void {
    for (const [_topic, sub] of this.subscriptions) {
      try {
        sub.unsubscribe();
      } catch {
        // ignore
      }
    }
    this.subscriptions.clear();
  }

  private handleReconnect(): void {
    if (!this.shouldReconnect) return;
    const maxAttempts = this.config.maxReconnectAttempts ?? DEFAULT_MAX_RECONNECT_ATTEMPTS;
    if (this.reconnectAttempts >= maxAttempts) {
      console.warn('[Realtime] Max reconnect attempts reached');
      return;
    }
    this.reconnectAttempts++;
  }
}
