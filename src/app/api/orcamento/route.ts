import type { NextRequest } from 'next/server';
import { getActiveProducts, getCategories } from '@/lib/products';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { sendQuoteEmails } from '@/lib/email';
import { quoteApiSchema } from '@/features/quote/schema';
import { buildEmail, type QuoteOrderItem } from '@/features/quote/messages';
import { generateOrderReference } from '@/features/quote/reference';

const MAX_PAYLOAD_BYTES = 20 * 1024;
const IDEMPOTENCY_TTL_MS = 10 * 60 * 1000;
const MAX_IDEMPOTENCY_ENTRIES = 500;

const processedRefs = new Map<string, number>();

interface ApiResponse {
  ok: boolean;
  ref?: string;
  code?: string;
}

function jsonResponse(body: ApiResponse, status: number, extraHeaders?: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
  });
}

function hasProcessedRef(ref: string, now = Date.now()): boolean {
  const expiresAt = processedRefs.get(ref);
  if (expiresAt === undefined) {
    return false;
  }
  if (now > expiresAt) {
    processedRefs.delete(ref);
    return false;
  }
  return true;
}

function markProcessedRef(ref: string, now = Date.now()): void {
  if (processedRefs.size >= MAX_IDEMPOTENCY_ENTRIES) {
    for (const [key, expiresAt] of processedRefs.entries()) {
      if (now > expiresAt) {
        processedRefs.delete(key);
      }
    }
  }
  processedRefs.set(ref, now + IDEMPOTENCY_TTL_MS);
}

export function resetProcessedQuoteRefs(): void {
  processedRefs.clear();
}

async function readRawBody(request: NextRequest): Promise<string> {
  if (typeof request.text === 'function') {
    return request.text();
  }
  const parsed = await request.json();
  return JSON.stringify(parsed);
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const ip = getClientIp(request.headers);
    const rateLimit = checkRateLimit(ip);

    if (!rateLimit.allowed) {
      const retryAfterSeconds = Math.max(1, Math.ceil((rateLimit.resetAt - Date.now()) / 1000));
      return jsonResponse({ ok: false, code: 'RATE_LIMITED' }, 429, {
        'Retry-After': String(retryAfterSeconds),
      });
    }

    let rawBody: string;
    try {
      rawBody = await readRawBody(request);
    } catch {
      return jsonResponse({ ok: false, code: 'INVALID_JSON' }, 400);
    }

    if (Buffer.byteLength(rawBody, 'utf8') > MAX_PAYLOAD_BYTES) {
      return jsonResponse({ ok: false, code: 'PAYLOAD_TOO_LARGE' }, 413);
    }

    let payload: unknown;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ ok: false, code: 'INVALID_JSON' }, 400);
    }

    const parsed = quoteApiSchema.safeParse(payload);
    if (!parsed.success) {
      return jsonResponse({ ok: false, code: 'VALIDATION_ERROR' }, 400);
    }

    const ref = parsed.data.ref ?? generateOrderReference();

    // Honeypot: se foi preenchido, é bot — retorna sucesso fake para não revelar defesa
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return jsonResponse({ ok: true, ref }, 200);
    }

    if (hasProcessedRef(ref)) {
      return jsonResponse({ ok: true, ref }, 200);
    }

    const [products, categories] = await Promise.all([getActiveProducts(), getCategories()]);
    const productById = new Map(products.map((product) => [product.id, product]));

    const resolvedItems: QuoteOrderItem[] = [];
    for (const item of parsed.data.itens) {
      const product = productById.get(item.id);
      if (!product) {
        return jsonResponse({ ok: false, code: 'INVALID_ITEMS' }, 400);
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

    const originHeader =
      request.headers.get('origin') ?? request.headers.get('referer') ?? undefined;
    const order = {
      ref,
      nome: parsed.data.nome,
      whatsapp: parsed.data.whatsapp,
      cidade: parsed.data.cidade,
      tipoCliente: parsed.data.tipoCliente || undefined,
      email: parsed.data.email || undefined,
      observacoes: parsed.data.observacoes || undefined,
      items: resolvedItems,
      categories,
      originUrl: originHeader,
      createdAt: new Date(),
    };

    const companyEmail = buildEmail(order);
    const customerEmail =
      parsed.data.copiaParaMim && parsed.data.email
        ? buildEmail(order, { isCustomerCopy: true })
        : null;

    const emailResult = await sendQuoteEmails({
      ref,
      companyEmail,
      customerEmail,
      customerAddress: parsed.data.email || undefined,
    });

    if (!emailResult.ok) {
      const status = emailResult.code === 'EMAIL_NOT_CONFIGURED' ? 503 : 502;
      return jsonResponse({ ok: false, code: emailResult.code }, status);
    }

    markProcessedRef(ref);
    return jsonResponse({ ok: true, ref }, 200);
  } catch {
    return jsonResponse({ ok: false, code: 'INTERNAL_ERROR' }, 500);
  }
}
