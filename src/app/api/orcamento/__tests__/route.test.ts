import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { NextRequest } from 'next/server';
import { POST, resetProcessedQuoteRefs } from '../route';
import { resetRateLimitStore } from '@/lib/rate-limit';
import * as emailModule from '@/lib/email';
import * as productsModule from '@/lib/products';

vi.mock('@/lib/products', () => ({
  getActiveProducts: vi.fn(() =>
    Promise.resolve([
      {
        id: 'amendoim-pimenta',
        slug: 'amendoim-pimenta',
        nome: 'Amendoim crocante — Pimenta',
        sabor: 'Pimenta',
        marca: 'Bonita',
        categoria: 'amendoim',
        unidade_venda: 'pote',
        quantidade_texto: '2,1 kg',
        peso_liquido_g: 2100,
        peso_drenado_g: null,
        unidades: null,
        preco_centavos: 9000,
        exibir_preco: false,
        imagem: 'fotos/amendoim-pimenta.jpg',
        destaque: true,
        status: 'ativo',
        ingredientes: null,
        alergicos: null,
        informacao_nutricional: null,
        conservacao: null,
        observacoes_internas: null,
        ordem: 1,
      },
      {
        id: 'batata-vinagrete',
        slug: 'batata-vinagrete',
        nome: 'Batata a vinagrete',
        sabor: null,
        marca: 'Bonita',
        categoria: 'conservas',
        unidade_venda: 'balde',
        quantidade_texto: '3,8 kg líquido · 3,1 kg drenado',
        peso_liquido_g: 3800,
        peso_drenado_g: 3100,
        unidades: null,
        preco_centavos: 8000,
        exibir_preco: false,
        imagem: 'fotos/batata-vinagrete.jpg',
        destaque: true,
        status: 'ativo',
        ingredientes: null,
        alergicos: null,
        informacao_nutricional: null,
        conservacao: null,
        observacoes_internas: null,
        ordem: 9,
      },
    ])
  ),
  getCategories: vi.fn(() =>
    Promise.resolve([
      { id: 'amendoim', nome: 'Amendoim crocante', ordem: 1 },
      { id: 'conservas', nome: 'Conservas a vinagrete', ordem: 2 },
    ])
  ),
}));

function createMockRequest(body: unknown, headers: Record<string, string> = {}): NextRequest {
  const raw = typeof body === 'string' ? body : JSON.stringify(body);
  return {
    text: async () => raw,
    json: async () => JSON.parse(raw),
    headers: new Headers({ 'content-type': 'application/json', ...headers }),
  } as unknown as NextRequest;
}

const VALID_PAYLOAD = {
  ref: 'ORC-20261210-TEST',
  nome: 'Maria Souza',
  whatsapp: '71986125301',
  cidade: 'Salvador',
  tipoCliente: 'Bar/restaurante',
  email: 'maria@exemplo.com.br',
  copiaParaMim: true,
  observacoes: 'Entrega na sexta.',
  itens: [
    { id: 'amendoim-pimenta', qtd: 2 },
    { id: 'batata-vinagrete', qtd: 1 },
  ],
  consentimento: true,
  website: '',
};

describe('POST /api/orcamento', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    resetRateLimitStore();
    resetProcessedQuoteRefs();
  });

  it('accepts valid quote submission, remounts items from catalog, and avoids duplicate emails for same ref', async () => {
    const sendSpy = vi
      .spyOn(emailModule, 'sendQuoteEmails')
      .mockResolvedValue({ ok: true, mode: 'resend', customerCopySent: true });

    const request1 = createMockRequest(VALID_PAYLOAD, { 'x-forwarded-for': '203.0.113.1' });
    const response1 = await POST(request1);

    expect(response1.status).toBe(200);
    const body1 = (await response1.json()) as { ok: boolean; ref: string };
    expect(body1).toEqual({ ok: true, ref: 'ORC-20261210-TEST' });
    expect(sendSpy).toHaveBeenCalledTimes(1);
    expect(sendSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        ref: 'ORC-20261210-TEST',
        customerAddress: 'maria@exemplo.com.br',
        companyEmail: expect.objectContaining({
          text: expect.stringContaining('Amendoim crocante — Pimenta'),
        }),
      })
    );

    // Duplicate retry with same ref returns 200 without sending email again
    const request2 = createMockRequest(VALID_PAYLOAD, { 'x-forwarded-for': '203.0.113.1' });
    const response2 = await POST(request2);
    expect(response2.status).toBe(200);
    expect(sendSpy).toHaveBeenCalledTimes(1);
  });

  it('generates an order reference when ref is omitted', async () => {
    vi.spyOn(emailModule, 'sendQuoteEmails').mockResolvedValue({
      ok: true,
      mode: 'dev-noop',
      customerCopySent: false,
    });

    const withoutRef = { ...VALID_PAYLOAD, ref: undefined };
    const request = createMockRequest(withoutRef, { 'x-forwarded-for': '203.0.113.2' });
    const response = await POST(request);

    expect(response.status).toBe(200);
    const body = (await response.json()) as { ok: boolean; ref: string };
    expect(body.ok).toBe(true);
    expect(body.ref).toMatch(/^ORC-\d{8}-[0-9A-Z]{4}$/);
  });

  it('rejects invalid JSON', async () => {
    const request = createMockRequest('{invalid-json', { 'x-forwarded-for': '203.0.113.3' });
    const response = await POST(request);

    expect(response.status).toBe(400);
    const body = (await response.json()) as { ok: boolean; code: string };
    expect(body.code).toBe('INVALID_JSON');
  });

  it('rejects payload larger than 20 KB', async () => {
    const largeObservacoes = 'x'.repeat(25000);
    const request = createMockRequest(
      {
        ...VALID_PAYLOAD,
        observacoes: largeObservacoes,
      },
      { 'x-forwarded-for': '203.0.113.4' }
    );

    const response = await POST(request);
    expect(response.status).toBe(413);
    const body = (await response.json()) as { ok: boolean; code: string };
    expect(body.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('silently discards honeypot-filled submissions without sending email', async () => {
    const sendSpy = vi.spyOn(emailModule, 'sendQuoteEmails');
    const request = createMockRequest(
      {
        ...VALID_PAYLOAD,
        website: 'https://spam.example.com',
      },
      { 'x-forwarded-for': '203.0.113.5' }
    );

    const response = await POST(request);
    expect(response.status).toBe(200);
    const body = (await response.json()) as { ok: boolean };
    expect(body.ok).toBe(true);
    expect(sendSpy).not.toHaveBeenCalled();
  });

  it('rejects schema validation errors (missing consentimento)', async () => {
    const request = createMockRequest(
      {
        ...VALID_PAYLOAD,
        consentimento: false,
      },
      { 'x-forwarded-for': '203.0.113.6' }
    );

    const response = await POST(request);
    expect(response.status).toBe(400);
    const body = (await response.json()) as { ok: boolean; code: string };
    expect(body.code).toBe('VALIDATION_ERROR');
  });

  it('rejects unknown or inactive product IDs', async () => {
    const request = createMockRequest(
      {
        ...VALID_PAYLOAD,
        itens: [
          { id: 'amendoim-pimenta', qtd: 1 },
          { id: 'biribiri-conserva', qtd: 1 },
        ],
      },
      { 'x-forwarded-for': '203.0.113.7' }
    );

    const response = await POST(request);
    expect(response.status).toBe(400);
    const body = (await response.json()) as { ok: boolean; code: string };
    expect(body.code).toBe('INVALID_ITEMS');
  });

  it('applies rate limit (5 requests per 10 minutes per IP)', async () => {
    vi.spyOn(emailModule, 'sendQuoteEmails').mockResolvedValue({
      ok: true,
      mode: 'dev-noop',
      customerCopySent: false,
    });

    const headers = { 'x-forwarded-for': '203.0.113.42' };
    for (let i = 0; i < 5; i++) {
      const request = createMockRequest({ ...VALID_PAYLOAD, ref: `ORC-20261210-000${i}` }, headers);
      const response = await POST(request);
      expect(response.status).toBe(200);
    }

    const blockedRequest = createMockRequest(
      { ...VALID_PAYLOAD, ref: 'ORC-20261210-0009' },
      headers
    );
    const blockedResponse = await POST(blockedRequest);
    expect(blockedResponse.status).toBe(429);
    expect(blockedResponse.headers.get('Retry-After')).toBeTruthy();
    const body = (await blockedResponse.json()) as { ok: boolean; code: string };
    expect(body.code).toBe('RATE_LIMITED');
  });

  it('returns 502 EMAIL_PROVIDER_ERROR when email provider fails', async () => {
    vi.spyOn(emailModule, 'sendQuoteEmails').mockResolvedValue({
      ok: false,
      code: 'EMAIL_PROVIDER_ERROR',
    });

    const request = createMockRequest(VALID_PAYLOAD, { 'x-forwarded-for': '203.0.113.8' });
    const response = await POST(request);

    expect(response.status).toBe(502);
    const body = (await response.json()) as { ok: boolean; code: string };
    expect(body).toEqual({ ok: false, code: 'EMAIL_PROVIDER_ERROR' });
  });

  it('returns 500 INTERNAL_ERROR on unexpected catalog failure without leaking details', async () => {
    vi.spyOn(productsModule, 'getActiveProducts').mockRejectedValueOnce(
      new Error('Disk read failure')
    );

    const request = createMockRequest(VALID_PAYLOAD, { 'x-forwarded-for': '203.0.113.9' });
    const response = await POST(request);

    expect(response.status).toBe(500);
    const body = (await response.json()) as { ok: boolean; code: string };
    expect(body).toEqual({ ok: false, code: 'INTERNAL_ERROR' });
  });
});
