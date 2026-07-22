import type { RealtimeEventEnvelope } from 'api-contracts';

export type TopicHandler<TPayload = Record<string, unknown>> = (
  envelope: RealtimeEventEnvelope<TPayload>
) => void;

export interface SubscriptionHandle {
  unsubscribe(): void;
}

export type ConnectionStatus = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'ERROR';

export interface RealtimeConfig {
  wsEndpoint: string;
  reconnectDelay?: number;
  maxReconnectAttempts?: number;
}

export const DEFAULT_RECONNECT_DELAY = 5000;
export const DEFAULT_MAX_RECONNECT_ATTEMPTS = 10;
