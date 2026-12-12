import { describe, it, expect, beforeEach } from 'vitest';
import {
  analyticsClient,
  getStoredEvents,
  clearEvents,
  trackProductView,
  trackAddToQuote,
  trackRemoveFromQuote,
  trackQuoteOpen,
  trackQuoteSubmit,
  trackWhatsAppOpen,
  trackEmailResult,
} from '@/lib/analytics';

describe('analytics library', () => {
  beforeEach(() => {
    clearEvents();
    analyticsClient.enable();
  });

  it('tracks product view events', () => {
    trackProductView('amendoim-pimenta');
    const events = getStoredEvents();

    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      type: 'product_view',
      id: 'amendoim-pimenta',
      timestamp: expect.any(Number),
    });
  });

  it('tracks add to quote events with category', () => {
    trackAddToQuote('amendoim-pimenta', 'amendoim');
    const events = getStoredEvents();

    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      type: 'add_to_quote',
      id: 'amendoim-pimenta',
      categoria: 'amendoim',
      timestamp: expect.any(Number),
    });
  });

  it('tracks remove from quote events', () => {
    trackRemoveFromQuote('batata-vinagrete');
    const events = getStoredEvents();

    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      type: 'remove_from_quote',
      id: 'batata-vinagrete',
      timestamp: expect.any(Number),
    });
  });

  it('tracks quote open events', () => {
    trackQuoteOpen();
    const events = getStoredEvents();

    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      type: 'quote_open',
      timestamp: expect.any(Number),
    });
  });

  it('tracks quote submit events with success status', () => {
    trackQuoteSubmit(3, true);
    const events = getStoredEvents();

    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      type: 'quote_submit',
      itens: 3,
      sucesso: true,
      timestamp: expect.any(Number),
    });
  });

  it('tracks whatsapp open events', () => {
    trackWhatsAppOpen();
    const events = getStoredEvents();

    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      type: 'whatsapp_open',
      timestamp: expect.any(Number),
    });
  });

  it('tracks email result events', () => {
    trackEmailResult(true);
    const events = getStoredEvents();

    expect(events).toHaveLength(1);
    expect(events[0]).toEqual({
      type: 'email_result',
      ok: true,
      timestamp: expect.any(Number),
    });
  });

  it('disables tracking when analytics disabled', () => {
    analyticsClient.disable();
    trackProductView('amendoim-pimenta');
    trackAddToQuote('batata-vinagrete', 'conservas');

    expect(getStoredEvents()).toHaveLength(0);
  });

  it('respects isEnabled status', () => {
    analyticsClient.disable();
    expect(analyticsClient.isEnabled()).toBe(false);

    analyticsClient.enable();
    expect(analyticsClient.isEnabled()).toBe(true);
  });

  it('limits stored events to 100', () => {
    for (let i = 0; i < 120; i++) {
      trackProductView(`product-${i}`);
    }

    const events = getStoredEvents();
    expect(events).toHaveLength(100);
    // First event should be product-20 (120 - 100 = 20)
    expect((events[0] as { id: string }).id).toBe('product-20');
    // Last event should be product-119
    expect((events[99] as { id: string }).id).toBe('product-119');
  });

  it('clearEvents removes all events', () => {
    trackProductView('amendoim-pimenta');
    trackAddToQuote('batata-vinagrete', 'conservas');

    clearEvents();
    expect(getStoredEvents()).toHaveLength(0);
  });
});
