import { describe, it, expect, vi } from 'vitest';
import type { QuoteCatalogProduct } from '@/features/quote/list';
import type { ProductCategory } from '@/lib/product-schema';
import {
  openWhatsAppWindow,
  prepareQuoteSubmission,
  submitQuoteToApi,
  validateSingleQuoteField,
} from '@/features/quote/submit';

const CATEGORIES: ProductCategory[] = [
  { id: 'amendoim', nome: 'Amendoim crocante', ordem: 1 },
  { id: 'petiscos', nome: 'Petiscos a vinagrete', ordem: 3 },
];

const PRODUCTS: QuoteCatalogProduct[] = [
  {
    id: 'amendoim-pimenta',
    slug: 'amendoim-pimenta',
    nome: 'Amendoim crocante — Pimenta',
    sabor: 'Pimenta',
    marca: 'Bonita',
    categoria: 'amendoim',
    quantidade_texto: '2,1 kg',
    imagem: 'fotos/amendoim-pimenta.jpg',
    ordem: 1,
  },
  {
    id: 'salsicha-1-3kg',
    slug: 'salsicha-1-3kg',
    nome: 'Salsicha a vinagrete',
    sabor: null,
    marca: 'Jumirim',
    categoria: 'petiscos',
    quantidade_texto: '1,3 kg',
    imagem: 'fotos/salsicha-vinagrete.jpg',
    ordem: 15,
  },
];

const VALID_FORM = {
  nome: 'Maria Souza',
  whatsapp: '(71) 98612-5301',
  cidade: 'Salvador - Pituba',
  tipoCliente: 'Bar/restaurante' as const,
  email: 'maria@exemplo.com.br',
  copiaParaMim: true,
  observacoes: 'Entrega na sexta.',
  consentimento: true as const,
  website: '',
};

describe('quote submission helpers', () => {
  it('prepares WhatsApp URL, mailto fallback, and minimal API payload from catalog', () => {
    const result = prepareQuoteSubmission(
      VALID_FORM,
      [
        { id: 'amendoim-pimenta', qtd: 2 },
        { id: 'salsicha-1-3kg', qtd: 1 },
      ],
      PRODUCTS,
      CATEGORIES,
      {
        createdAt: new Date('2026-12-10T10:00:00-03:00'),
        random: () => 0,
        whatsappNumber: '5571986125301',
        fallbackEmail: 'contato@bonita.example.com',
        originUrl: 'https://bonita.example.com/catalogo',
      }
    );

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.submission.ref).toBe('ORC-20261210-0000');
    expect(result.submission.itemCount).toBe(2);
    expect(result.submission.totalUnits).toBe(3);
    expect(result.submission.whatsappUrl).toContain('https://wa.me/5571986125301?text=');
    expect(result.submission.whatsappText).toContain('Amendoim crocante — Pimenta');
    expect(result.submission.whatsappText).toContain('marca Jumirim');
    expect(result.submission.mailtoUrl).toContain('mailto:contato@bonita.example.com?');
    expect(result.submission.apiPayload.itens).toEqual([
      { id: 'amendoim-pimenta', qtd: 2 },
      { id: 'salsicha-1-3kg', qtd: 1 },
    ]);
    expect(result.submission.apiPayload.whatsapp).toBe('71986125301');
  });

  it('returns field errors when form or list is invalid', () => {
    const invalidForm = prepareQuoteSubmission(
      { ...VALID_FORM, nome: 'A', consentimento: false },
      [{ id: 'amendoim-pimenta', qtd: 1 }],
      PRODUCTS,
      CATEGORIES
    );

    expect(invalidForm.ok).toBe(false);
    if (!invalidForm.ok) {
      expect(invalidForm.errors.nome).toBeTruthy();
      expect(invalidForm.errors.consentimento).toBeTruthy();
    }

    expect(validateSingleQuoteField('whatsapp', { ...VALID_FORM, whatsapp: '123' })).toBeTruthy();
    expect(validateSingleQuoteField('whatsapp', VALID_FORM)).toBeUndefined();

    const emptyList = prepareQuoteSubmission(VALID_FORM, [], PRODUCTS, CATEGORIES);
    expect(emptyList.ok).toBe(false);
  });

  it('detects blocked popups and handles API success and network failure', async () => {
    expect(openWhatsAppWindow('https://wa.me/5571986125301', () => null)).toBe(false);
    expect(
      openWhatsAppWindow('https://wa.me/5571986125301', () => ({ closed: true }) as Window)
    ).toBe(false);
    expect(
      openWhatsAppWindow('https://wa.me/5571986125301', () => ({ closed: false }) as Window)
    ).toBe(true);

    const okFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, ref: 'ORC-20261210-ABCD' }),
    });
    const okResult = await submitQuoteToApi(
      {
        ...VALID_FORM,
        whatsapp: '71986125301',
        consentimento: true,
        itens: [{ id: 'amendoim-pimenta', qtd: 1 }],
      },
      okFetch as unknown as typeof fetch
    );
    expect(okFetch).toHaveBeenCalledWith(
      '/api/orcamento',
      expect.objectContaining({ method: 'POST', keepalive: true })
    );
    expect(okResult).toEqual({ ok: true, ref: 'ORC-20261210-ABCD' });

    const failingFetch = vi.fn().mockRejectedValue(new Error('Offline'));
    const failResult = await submitQuoteToApi(
      {
        ...VALID_FORM,
        whatsapp: '71986125301',
        consentimento: true,
        itens: [{ id: 'amendoim-pimenta', qtd: 1 }],
      },
      failingFetch as unknown as typeof fetch
    );
    expect(failResult).toEqual({ ok: false, code: 'NETWORK_ERROR' });
  });
});
