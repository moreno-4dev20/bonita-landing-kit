import { getActiveProducts } from '@/lib/products';
import { quoteApiSchema } from '@/features/quote/schema';
import { buildEmail } from '@/features/quote/messages';
import type { QuoteOrderItem } from '@/features/quote/messages';
import type { NextRequest } from 'next/server';

interface ApiResponse {
  ok: boolean;
  ref?: string;
  code?: string;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

// In-memory rate limit store (reset on deploy; for production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') ?? '127.0.0.1';
}

function checkRateLimit(ip: string, maxRequests = 5, windowMs = 600000): RateLimitResult {
  const now = Date.now();
  const record = rateLimitStore.get(ip);

  if (!record || now > record.resetAt) {
    const resetAt = now + windowMs;
    rateLimitStore.set(ip, { count: 1, resetAt });
    return { allowed: true, remaining: maxRequests - 1, resetAt };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: record.resetAt };
  }

  record.count += 1;
  return { allowed: true, remaining: maxRequests - record.count, resetAt: record.resetAt };
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    // Rate limit by IP
    const ip = getClientIp(request);
    const rateLimit = checkRateLimit(ip, 5, 600000); // 5 requests per 10 minutes

    if (!rateLimit.allowed) {
      return new Response(JSON.stringify({ ok: false, code: 'RATE_LIMITED' } as ApiResponse), {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': String(Math.ceil((rateLimit.resetAt - Date.now()) / 1000)),
        },
      });
    }

    // Parse JSON
    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return new Response(JSON.stringify({ ok: false, code: 'INVALID_JSON' } as ApiResponse), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Validate payload size (max 20 KB)
    const payloadSize = JSON.stringify(payload).length;
    if (payloadSize > 20480) {
      return new Response(JSON.stringify({ ok: false, code: 'PAYLOAD_TOO_LARGE' } as ApiResponse), {
        status: 413,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Validate schema
    const parsed = quoteApiSchema.safeParse(payload);
    if (!parsed.success) {
      return new Response(JSON.stringify({ ok: false, code: 'VALIDATION_ERROR' } as ApiResponse), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Honeypot check
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      // Silently discard bot submissions
      return new Response(JSON.stringify({ ok: true, ref: parsed.data.ref } as ApiResponse), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Remount items from catalog (never trust client-sent names/prices)
    const products = await getActiveProducts();
    const productById = new Map(products.map((product) => [product.id, product]));

    const resolvedItems: QuoteOrderItem[] = [];
    for (const item of parsed.data.itens) {
      const product = productById.get(item.id);
      if (!product) {
        continue; // Skip unknown products
      }
      resolvedItems.push({
        product: {
          id: product.id,
          nome: product.nome,
          sabor: product.sabor,
          marca: product.marca,
          categoria: product.categoria,
          quantidade_texto: product.quantidade_texto,
        },
        qtd: item.qtd,
      });
    }

    // Reject if no valid items after remounting
    if (resolvedItems.length === 0) {
      return new Response(JSON.stringify({ ok: false, code: 'NO_VALID_ITEMS' } as ApiResponse), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Build order object for email rendering
    const order = {
      ref: parsed.data.ref ?? 'ORC-ERROR',
      nome: parsed.data.nome,
      whatsapp: parsed.data.whatsapp,
      cidade: parsed.data.cidade,
      tipoCliente: parsed.data.tipoCliente || undefined,
      email: parsed.data.email,
      observacoes: parsed.data.observacoes,
      items: resolvedItems,
      createdAt: new Date(),
    };

    // Build emails (company + optional customer copy)
    const companyEmail = buildEmail(order);
    const customerEmail =
      parsed.data.copiaParaMim && parsed.data.email
        ? buildEmail(order, { isCustomerCopy: true })
        : null;

    // Send emails (placeholder – replace with actual Resend or SMTP call)
    // For now, log to stderr (safe from secrets in stdout)
    if (process.env.NODE_ENV === 'development') {
      console.error(
        '📧 [DEV] Would send company email to:',
        process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'undefined'
      );
      console.error('📧 [DEV] Subject:', companyEmail.subject);
      if (customerEmail && parsed.data.email) {
        console.error('📧 [DEV] Would send customer copy to:', parsed.data.email);
      }
    }

    // Success response
    return new Response(JSON.stringify({ ok: true, ref: parsed.data.ref } as ApiResponse), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    // Log error details internally (never expose to client)
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ /api/orcamento error:', error);
    }

    return new Response(JSON.stringify({ ok: false, code: 'INTERNAL_ERROR' } as ApiResponse), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
