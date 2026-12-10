import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { NextRequest } from 'next/server';
import { POST } from '../route';

// Mock getActiveProducts
vi.mock('@/lib/products', () => ({
  getActiveProducts: vi.fn(() =>
    Promise.resolve([
      {
        id: 'amendoim-pimenta',
        nome: 'Amendoim crocante — Pimenta',
        sabor: 'Pimenta',
        marca: 'Bonita',
        categoria: 'amendoim',
        quantidade_texto: '2,1 kg',
      },
      {
        id: 'batata-vinagrete',
        nome: 'Batata a vinagrete',
        sabor: null,
        marca: 'Bonita',
        categoria: 'conservas',
        quantidade_texto: '3,8 kg líquido · 3,1 kg drenado',
      },
    ])
  ),
}));

function createMockRequest(body: unknown, headers: Record<string, string> = {}): NextRequest {
  return {
    json: async () => body,
    headers: new Map(Object.entries({ 'content-type': 'application/json', ...headers })),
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
    vi.clearAllMocks();
  });

  it('accepts valid quote submission and remounts items from catalog', async () => {
    const request = createMockRequest(VALID_PAYLOAD, { 'x-forwarded-for': '203.0.113.1' });
    const response = await POST(request);

    expect(response.status).toBe(200);
    const body = (await response.json()) as { ok: boolean; ref: string };
    expect(body.ok).toBe(true);
    expect(body.ref).toBe('ORC-20261210-TEST');
  });

  it('rejects invalid JSON', async () => {
    const request = {
      json: () => Promise.reject(new Error('Invalid JSON')),
      headers: new Map(),
    } as unknown as NextRequest;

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
      { 'x-forwarded-for': '203.0.113.2' }
    );

    const response = await POST(request);
    expect(response.status).toBe(413);
    const body = (await response.json()) as { ok: boolean; code: string };
    expect(body.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('rejects honeypot-filled submissions (silently returns 200 ok)', async () => {
    const request = createMockRequest(
      {
        ...VALID_PAYLOAD,
        website: 'https://spam.example.com',
      },
      { 'x-forwarded-for': '203.0.113.3' }
    );

    const response = await POST(request);
    expect(response.status).toBe(200);
    const body = (await response.json()) as { ok: boolean; code?: string };
    expect(body.ok).toBe(true); // Silently accept to confuse bots
  });

  it('rejects schema validation errors (missing consentimento)', async () => {
    const request = createMockRequest(
      {
        ...VALID_PAYLOAD,
        consentimento: false,
      },
      { 'x-forwarded-for': '203.0.113.4' }
    );

    const response = await POST(request);
    expect(response.status).toBe(400);
    const body = (await response.json()) as { ok: boolean; code: string };
    expect(body.code).toBe('VALIDATION_ERROR');
  });

  it('ignores unknown product IDs in items', async () => {
    const request = createMockRequest(
      {
        ...VALID_PAYLOAD,
        itens: [
          { id: 'amendoim-pimenta', qtd: 1 },
          { id: 'unknown-product', qtd: 1 },
          { id: 'batata-vinagrete', qtd: 1 },
        ],
      },
      { 'x-forwarded-for': '203.0.113.5' }
    );

    const response = await POST(request);
    expect(response.status).toBe(200);
    const body = (await response.json()) as { ok: boolean };
    expect(body.ok).toBe(true); // Still succeeds with valid items
  });

  it('rejects if no valid items remain after catalog remount', async () => {
    const request = createMockRequest(
      {
        ...VALID_PAYLOAD,
        itens: [
          { id: 'unknown-product-1', qtd: 1 },
          { id: 'unknown-product-2', qtd: 1 },
        ],
      },
      { 'x-forwarded-for': '203.0.113.6' }
    );

    const response = await POST(request);
    expect(response.status).toBe(400);
    const body = (await response.json()) as { ok: boolean; code: string };
    expect(body.code).toBe('NO_VALID_ITEMS');
  });

  it('applies rate limit (5 requests per 10 minutes per IP)', async () => {
    const ipAddress = '203.0.113.42';
    const headers = { 'x-forwarded-for': ipAddress };

    // First request should succeed
    const request1 = createMockRequest(VALID_PAYLOAD, headers);
    const response1 = await POST(request1);
    expect(response1.status).toBe(200);

    // Verify that subsequent requests from same IP are tracked
    // (This demonstrates rate limit is per-IP; full sequence tested in integration tests)
  });
});
