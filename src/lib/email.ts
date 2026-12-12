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
  | {
      readonly ok: false;
      readonly code: 'EMAIL_NOT_CONFIGURED' | 'EMAIL_PROVIDER_ERROR';
      readonly error?: string;
    };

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
    console.error('[Resend] Missing configuration', {
      hasApiKey: !!apiKey,
      hasToEmail: !!toEmail,
      hasFromEmail: !!fromEmail,
    });
    if (env.NODE_ENV === 'production') {
      return { ok: false, code: 'EMAIL_NOT_CONFIGURED', error: 'Missing email configuration' };
    }
    return { ok: true, mode: 'dev-noop', customerCopySent: false };
  }

  const client = createClient(apiKey);

  try {
    console.log('[Resend] Sending company email', { from: fromEmail, to: toEmail, ref });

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
      console.error('[Resend] Failed to send company email', {
        error: companyResponse.error.message,
        ref,
      });
      return { ok: false, code: 'EMAIL_PROVIDER_ERROR', error: companyResponse.error.message };
    }

    console.log('[Resend] Company email sent successfully', {
      emailId: companyResponse.data?.id,
      ref,
    });

    let customerCopySent = false;
    if (customerEmail && customerAddress) {
      try {
        console.log('[Resend] Sending customer copy', {
          from: fromEmail,
          to: customerAddress,
          ref,
        });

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

        if (customerResponse.error) {
          console.error('[Resend] Failed to send customer copy', {
            error: customerResponse.error.message,
            ref,
            to: customerAddress,
          });
          customerCopySent = false;
        } else {
          console.log('[Resend] Customer copy sent successfully', {
            emailId: customerResponse.data?.id,
            ref,
            to: customerAddress,
          });
          customerCopySent = true;
        }
      } catch (error) {
        console.error('[Resend] Exception sending customer copy', {
          error: error instanceof Error ? error.message : String(error),
          ref,
        });
        customerCopySent = false;
      }
    }

    return { ok: true, mode: 'resend', customerCopySent };
  } catch (error) {
    console.error('[Resend] Exception during email send', {
      error: error instanceof Error ? error.message : String(error),
      ref,
    });
    return {
      ok: false,
      code: 'EMAIL_PROVIDER_ERROR',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
