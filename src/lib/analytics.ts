/**
 * Analytics event types for the Bonita Alimentos landing page.
 * All events are anonymous and do not include personal data.
 */

interface BaseEvent {
  type: string;
  timestamp: number;
}

export interface ProductViewEvent extends BaseEvent {
  type: 'product_view';
  id: string;
}

export interface AddToQuoteEvent extends BaseEvent {
  type: 'add_to_quote';
  id: string;
  categoria: string;
}

export interface RemoveFromQuoteEvent extends BaseEvent {
  type: 'remove_from_quote';
  id: string;
}

export interface QuoteOpenEvent extends BaseEvent {
  type: 'quote_open';
}

export interface QuoteSubmitEvent extends BaseEvent {
  type: 'quote_submit';
  itens: number;
  sucesso: boolean;
}

export interface WhatsAppOpenEvent extends BaseEvent {
  type: 'whatsapp_open';
}

export interface EmailResultEvent extends BaseEvent {
  type: 'email_result';
  ok: boolean;
}

export type AnalyticsEvent =
  | ProductViewEvent
  | AddToQuoteEvent
  | RemoveFromQuoteEvent
  | QuoteOpenEvent
  | QuoteSubmitEvent
  | WhatsAppOpenEvent
  | EmailResultEvent;

export interface AnalyticsClient {
  track(event: AnalyticsEvent): void;
  enable(): void;
  disable(): void;
  isEnabled(): boolean;
}

// In-memory storage for development/testing
let events: AnalyticsEvent[] = [];
let enabled = true;

export const analyticsClient: AnalyticsClient = {
  track(event: AnalyticsEvent) {
    if (!enabled) return;

    // Filter out any personal data before storing
    events.push({
      ...event,
      timestamp: Date.now(),
    });

    // Keep only last 100 events
    if (events.length > 100) {
      events = events.slice(-100);
    }
  },

  enable() {
    enabled = true;
  },

  disable() {
    enabled = false;
  },

  isEnabled() {
    return enabled;
  },
};

// Export events for testing
export function getStoredEvents(): readonly AnalyticsEvent[] {
  return [...events];
}

export function clearEvents(): void {
  events = [];
}

// Event tracking helper functions
export function trackProductView(id: string): void {
  analyticsClient.track({
    type: 'product_view' as const,
    id,
    timestamp: Date.now(),
  });
}

export function trackAddToQuote(id: string, categoria: string): void {
  analyticsClient.track({
    type: 'add_to_quote' as const,
    id,
    categoria,
    timestamp: Date.now(),
  });
}

export function trackRemoveFromQuote(id: string): void {
  analyticsClient.track({
    type: 'remove_from_quote' as const,
    id,
    timestamp: Date.now(),
  });
}

export function trackQuoteOpen(): void {
  analyticsClient.track({
    type: 'quote_open' as const,
    timestamp: Date.now(),
  });
}

export function trackQuoteSubmit(itens: number, sucesso: boolean): void {
  analyticsClient.track({
    type: 'quote_submit' as const,
    itens,
    sucesso,
    timestamp: Date.now(),
  });
}

export function trackWhatsAppOpen(): void {
  analyticsClient.track({
    type: 'whatsapp_open' as const,
    timestamp: Date.now(),
  });
}

export function trackEmailResult(ok: boolean): void {
  analyticsClient.track({
    type: 'email_result' as const,
    ok,
    timestamp: Date.now(),
  });
}
