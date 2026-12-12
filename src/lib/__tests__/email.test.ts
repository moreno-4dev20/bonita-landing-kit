import { describe, it, expect, vi } from 'vitest';
import { sendQuoteEmails, type EmailSenderClient } from '@/lib/email';
import type { BuiltEmail } from '@/features/quote/messages';

const COMPANY_EMAIL: BuiltEmail = {
  subject: 'Orçamento ORC-20261212-ABCD — Maria Souza (Salvador)',
  text: 'Texto do pedido',
  html: '<p>Texto do pedido</p>',
  replyTo: 'maria@exemplo.com.br',
};

const CUSTOMER_EMAIL: BuiltEmail = {
  subject: 'Cópia do orçamento ORC-20261212-ABCD — Bonita Alimentos',
  text: 'Cópia do pedido',
  html: '<p>Cópia do pedido</p>',
};

describe('sendQuoteEmails', () => {
  it('skips sending in non-production when env vars are missing', async () => {
    const result = await sendQuoteEmails({
      ref: 'ORC-20261212-ABCD',
      companyEmail: COMPANY_EMAIL,
      env: { NODE_ENV: 'test' } as NodeJS.ProcessEnv,
    });

    expect(result).toEqual({ ok: true, mode: 'dev-noop', customerCopySent: false });
  });

  it('returns EMAIL_NOT_CONFIGURED in production when env vars are missing', async () => {
    const result = await sendQuoteEmails({
      ref: 'ORC-20261212-ABCD',
      companyEmail: COMPANY_EMAIL,
      env: { NODE_ENV: 'production' } as NodeJS.ProcessEnv,
    });

    expect(result).toEqual({ ok: false, code: 'EMAIL_NOT_CONFIGURED' });
  });

  it('sends company email and optional customer copy via Resend client with idempotency keys', async () => {
    const sendMock = vi.fn().mockResolvedValue({ data: { id: 'email_123' }, error: null });
    const client: EmailSenderClient = { emails: { send: sendMock } };

    const result = await sendQuoteEmails({
      ref: 'ORC-20261212-ABCD',
      companyEmail: COMPANY_EMAIL,
      customerEmail: CUSTOMER_EMAIL,
      customerAddress: 'maria@exemplo.com.br',
      env: {
        NODE_ENV: 'production',
        RESEND_API_KEY: 're_test_key',
        QUOTE_TO_EMAIL: 'pedroniella@gmail.com',
        QUOTE_FROM_EMAIL: 'orcamentos@bonita.example.com',
      } as NodeJS.ProcessEnv,
      createClient: () => client,
    });

    expect(result).toEqual({ ok: true, mode: 'resend', customerCopySent: true });
    expect(sendMock).toHaveBeenCalledTimes(2);
    expect(sendMock).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        from: 'orcamentos@bonita.example.com',
        to: 'pedroniella@gmail.com',
        replyTo: 'maria@exemplo.com.br',
      }),
      { idempotencyKey: 'quote-company-ORC-20261212-ABCD' }
    );
    expect(sendMock).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        from: 'orcamentos@bonita.example.com',
        to: 'maria@exemplo.com.br',
      }),
      { idempotencyKey: 'quote-customer-ORC-20261212-ABCD' }
    );
  });

  it('returns EMAIL_PROVIDER_ERROR when Resend returns an error or throws', async () => {
    const errorClient: EmailSenderClient = {
      emails: {
        send: vi.fn().mockResolvedValue({ data: null, error: { message: 'Provider down' } }),
      },
    };

    const errorResult = await sendQuoteEmails({
      ref: 'ORC-20261212-ABCD',
      companyEmail: COMPANY_EMAIL,
      env: {
        NODE_ENV: 'production',
        RESEND_API_KEY: 're_test_key',
        QUOTE_TO_EMAIL: 'pedroniella@gmail.com',
        QUOTE_FROM_EMAIL: 'orcamentos@bonita.example.com',
      } as NodeJS.ProcessEnv,
      createClient: () => errorClient,
    });
    expect(errorResult).toEqual({ ok: false, code: 'EMAIL_PROVIDER_ERROR' });

    const throwingClient: EmailSenderClient = {
      emails: {
        send: vi.fn().mockRejectedValue(new Error('Network timeout')),
      },
    };

    const throwResult = await sendQuoteEmails({
      ref: 'ORC-20261212-ABCD',
      companyEmail: COMPANY_EMAIL,
      env: {
        NODE_ENV: 'production',
        RESEND_API_KEY: 're_test_key',
        QUOTE_TO_EMAIL: 'pedroniella@gmail.com',
        QUOTE_FROM_EMAIL: 'orcamentos@bonita.example.com',
      } as NodeJS.ProcessEnv,
      createClient: () => throwingClient,
    });
    expect(throwResult).toEqual({ ok: false, code: 'EMAIL_PROVIDER_ERROR' });
  });
});
