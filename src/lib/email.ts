import { Resend } from 'resend';
import type { BuiltEmail } from '@/features/quote/messages';

export interface EmailSenderClient {
  emails: {
    send: (
      payload: {
        from: string;
        to: string | string[];
        subject: string;
        text: string;
        html: string;
        replyTo?: string;
      },
      options?: { idempotencyKey?: string }
    ) => Promise<{ data: { id: string } | null; error: { message: string } | null }>;
  };
}

export interface SendQuoteEmailsInput {
  readonly ref: string;
  readonly companyEmail: BuiltEmail;
  readonly customerEmail?: BuiltEmail | null;
  readonly customerAddress?: string;
  readonly env?: NodeJS.ProcessEnv;
  readonly createClient?: (apiKey: string) => EmailSenderClient;
}

export type SendQuoteEmailsResult =
  | { readonly ok: true; readonly mode: 'resend' | 'dev-noop'; readonly customerCopySent: boolean }
  | { readonly ok: false; readonly code: 'EMAIL_NOT_CONFIGURED' | 'EMAIL_PROVIDER_ERROR' };

export async function sendQuoteEmails({
  ref,
  companyEmail,
  customerEmail,
  customerAddress,
  env = process.env,
  createClient = (apiKey) => new Resend(apiKey) as unknown as EmailSenderClient,
}: SendQuoteEmailsInput): Promise<SendQuoteEmailsResult> {
  const apiKey = env.RESEND_API_KEY?.trim();
  const toEmail = env.QUOTE_TO_EMAIL?.trim();
  const fromEmail = env.QUOTE_FROM_EMAIL?.trim();

  if (!apiKey || !toEmail || !fromEmail) {
    if (env.NODE_ENV === 'production') {
      return { ok: false, code: 'EMAIL_NOT_CONFIGURED' };
    }
    return { ok: true, mode: 'dev-noop', customerCopySent: false };
  }

  const client = createClient(apiKey);

  try {
    const companyResponse = await client.emails.send(
      {
        from: fromEmail,
        to: toEmail,
        subject: companyEmail.subject,
        text: companyEmail.text,
        html: companyEmail.html,
        ...(companyEmail.replyTo ? { replyTo: companyEmail.replyTo } : {}),
      },
      { idempotencyKey: `quote-company-${ref}` }
    );

    if (companyResponse.error) {
      return { ok: false, code: 'EMAIL_PROVIDER_ERROR' };
    }

    let customerCopySent = false;
    if (customerEmail && customerAddress) {
      try {
        const customerResponse = await client.emails.send(
          {
            from: fromEmail,
            to: customerAddress,
            subject: customerEmail.subject,
            text: customerEmail.text,
            html: customerEmail.html,
          },
          { idempotencyKey: `quote-customer-${ref}` }
        );
        customerCopySent = !customerResponse.error;
      } catch {
        // Falha ao enviar cópia ao cliente; companyEmail já foi enviado (ok).
        // Cópia é "best effort" — não bloqueia resultado final.
        customerCopySent = false;
      }
    }

    return { ok: true, mode: 'resend', customerCopySent };
  } catch {
    return { ok: false, code: 'EMAIL_PROVIDER_ERROR' };
  }
}
