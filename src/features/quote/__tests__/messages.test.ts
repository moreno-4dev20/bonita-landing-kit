import { describe, it, expect } from 'vitest';
import {
  buildEmail,
  buildMailtoFallbackUrl,
  buildWhatsAppText,
  buildWhatsAppUrl,
  escapeHtml,
  WHATSAPP_MAX_LENGTH,
  type QuoteOrder,
  type QuoteOrderItem,
} from '@/features/quote/messages';
import type { ProductCategory } from '@/lib/product-schema';

const CATEGORIES: ProductCategory[] = [
  { id: 'amendoim', nome: 'Amendoim crocante', ordem: 1 },
  { id: 'conservas', nome: 'Conservas a vinagrete', ordem: 2 },
  { id: 'petiscos', nome: 'Petiscos a vinagrete', ordem: 3 },
  { id: 'ovos', nome: 'Ovos in natura', ordem: 4 },
];

const SAMPLE_ITEMS: QuoteOrderItem[] = [
  {
    qtd: 2,
    product: {
      id: 'amendoim-pimenta',
      nome: 'Amendoim crocante — Pimenta',
      sabor: 'Pimenta',
      marca: 'Bonita',
      categoria: 'amendoim',
      quantidade_texto: '2,1 kg',
      unidade_venda: 'pote',
    },
  },
  {
    qtd: 1,
    product: {
      id: 'batata-vinagrete',
      nome: 'Batata a vinagrete',
      sabor: null,
      marca: 'Bonita',
      categoria: 'conservas',
      quantidade_texto: '3,8 kg líquido · 3,1 kg drenado',
      unidade_venda: 'balde',
    },
  },
  {
    qtd: 4,
    product: {
      id: 'salsicha-1-3kg',
      nome: 'Salsicha a vinagrete',
      sabor: null,
      marca: 'Jumirim',
      categoria: 'petiscos',
      quantidade_texto: '1,3 kg',
      unidade_venda: 'pote',
    },
  },
];

const BASE_ORDER: QuoteOrder = {
  ref: 'ORC-20261204-K3F9',
  nome: 'Maria Souza',
  whatsapp: '71986125301',
  cidade: 'Salvador - Pituba',
  tipoCliente: 'Bar/restaurante',
  email: 'maria@exemplo.com.br',
  observacoes: 'entrega na sexta, se possível.',
  items: SAMPLE_ITEMS,
  categories: CATEGORIES,
  originUrl: 'https://bonita.example.com/catalogo',
  createdAt: new Date('2026-12-04T15:30:00-03:00'),
};

describe('quote messages builders', () => {
  it('builds WhatsApp text following docs/03 model without prices', () => {
    const text = buildWhatsAppText({
      ...BASE_ORDER,
      whatsapp: '',
    });

    expect(text).toBe(
      [
        'Olá, Bonita Alimentos! Quero um orçamento.',
        '',
        '*Pedido ORC-20261204-K3F9*',
        'Nome: Maria Souza',
        'Cidade/bairro: Salvador - Pituba',
        'Tipo de cliente: Bar/restaurante',
        '',
        '*Itens (3):*',
        '• 2× Amendoim crocante — Pimenta (2,1 kg)',
        '• 1× Batata a vinagrete (3,8 kg líq. · 3,1 kg dren.)',
        '• 4× Salsicha a vinagrete (1,3 kg) — marca Jumirim',
        '',
        'Observações: entrega na sexta, se possível.',
        '',
        'Enviado pelo site da Bonita.',
      ].join('\n')
    );
    expect(text).not.toMatch(/R\$/);
  });

  it('includes formatted WhatsApp phone when provided and hides unconfirmed brand', () => {
    const text = buildWhatsAppText({
      ...BASE_ORDER,
      tipoCliente: '',
      observacoes: '',
      items: [
        {
          qtd: 1,
          product: {
            id: 'item-confirmar',
            nome: 'Porção teste',
            sabor: null,
            marca: 'confirmar',
            categoria: 'petiscos',
            quantidade_texto: '280 g',
            unidade_venda: 'pote',
          },
        },
      ],
    });

    expect(text).toContain('WhatsApp: (71) 98612-5301');
    expect(text).not.toContain('Tipo de cliente:');
    expect(text).not.toContain('Observações:');
    expect(text).not.toContain('marca confirmar');
  });

  it('groups items by category when detailed WhatsApp text exceeds 1800 chars', () => {
    const manyItems: QuoteOrderItem[] = Array.from({ length: 30 }, (_, index) => ({
      qtd: (index % 5) + 1,
      product: {
        id: `amendoim-${index + 1}`,
        nome: `Amendoim crocante — Sabor Especial Número ${index + 1}`,
        sabor: `Sabor ${index + 1}`,
        marca: index % 7 === 0 ? 'Jumirim' : 'Bonita',
        categoria: index < 15 ? 'amendoim' : 'conservas',
        quantidade_texto: '2,1 kg líquido · 1,8 kg drenado',
        unidade_venda: 'pote',
      },
    }));

    const text = buildWhatsAppText({
      ...BASE_ORDER,
      items: manyItems,
    });

    expect(text.length).toBeLessThanOrEqual(WHATSAPP_MAX_LENGTH);
    expect(text).toContain('• Amendoim crocante: Sabor 1 (Jumirim) ×1, Sabor 2 ×2');
    expect(text).toContain('• Conservas a vinagrete:');
  });

  it('keeps WhatsApp text within 1800 chars and advises splitting when even grouped text overflows', () => {
    const hugeItems: QuoteOrderItem[] = Array.from({ length: 40 }, (_, index) => ({
      qtd: 10,
      product: {
        id: `prod-${index + 1}`,
        nome: `Produto com nome bem longo para testar limite máximo ${index + 1}`,
        sabor: `Sabor muito longo e detalhado número ${index + 1}`,
        marca: 'Jumirim',
        categoria: `categoria-${index + 1}`,
        quantidade_texto: '3,8 kg líquido · 3,1 kg drenado',
        unidade_venda: 'balde',
      },
    }));

    const text = buildWhatsAppText({
      ...BASE_ORDER,
      observacoes: '🌶️ '.repeat(160),
      items: hugeItems,
    });

    expect(text.length).toBeLessThanOrEqual(WHATSAPP_MAX_LENGTH);
    expect(text).toContain('divida este pedido em dois envios');
  });

  it('builds encoded WhatsApp URL and mailto fallback URL', () => {
    const url = buildWhatsAppUrl('Olá & teste 100%', '+55 (71) 98612-5301');
    expect(url).toBe('https://wa.me/5571986125301?text=Ol%C3%A1%20%26%20teste%20100%25');

    const mailto = buildMailtoFallbackUrl('pedroniella@gmail.com', {
      subject: 'Orçamento ORC-1',
      text: 'Linha 1\nLinha 2',
    });
    expect(mailto).toBe(
      'mailto:pedroniella@gmail.com?subject=Or%C3%A7amento%20ORC-1&body=Linha%201%0ALinha%202'
    );
  });

  it('escapes HTML, prevents header injection, and rejects unsafe origin URLs in company email', () => {
    const email = buildEmail({
      ...BASE_ORDER,
      nome: 'Maria <script>alert(1)</script>\r\nBcc: evil@example.com',
      cidade: 'Salvador\nPituba',
      observacoes: 'Usar "aspas" & <tags> 🌶️\nSegunda linha',
      originUrl: 'javascript:alert(1)',
    });

    expect(email.subject).toBe(
      'Orçamento ORC-20261204-K3F9 — Maria <script>alert(1)</script> Bcc: evil@example.com (Salvador Pituba)'
    );
    expect(email.subject).not.toMatch(/[\r\n]/);
    expect(email.replyTo).toBe('maria@exemplo.com.br');

    expect(email.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(email.html).not.toContain('<script>');
    expect(email.html).toContain('Usar &quot;aspas&quot; &amp; &lt;tags&gt; 🌶️<br />Segunda linha');
    expect(email.html).toContain('https://wa.me/5571986125301');
    expect(email.html).toContain('(Marca Jumirim)');
    expect(email.html).not.toContain('javascript:alert(1)');
    expect(email.html).not.toMatch(/R\$/);
    expect(email.text).toContain('•'.replace('•', '- 2× Amendoim crocante — Pimenta (2,1 kg)'));
  });

  it('builds customer copy email without deadline promises or replyTo', () => {
    const copy = buildEmail(BASE_ORDER, { isCustomerCopy: true });

    expect(copy.subject).toBe('Cópia do orçamento ORC-20261204-K3F9 — Bonita Alimentos');
    expect(copy.replyTo).toBeUndefined();
    expect(copy.text).toContain('Recebemos seu pedido de orçamento. Responderemos pelo WhatsApp.');
    expect(copy.html).toContain('Recebemos seu pedido de orçamento. Responderemos pelo WhatsApp.');
    expect(copy.text).not.toMatch(/prazo|horas|minutos/i);
  });

  it('escapes all HTML special characters', () => {
    expect(escapeHtml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&#39;');
  });

  it('drops malformed replyTo addresses and strips query delimiters from mailto recipient', () => {
    const email = buildEmail({
      ...BASE_ORDER,
      email: 'maria@exemplo.com, evil@attacker.com',
    });
    expect(email.replyTo).toBeUndefined();

    const mailto = buildMailtoFallbackUrl('pedroniella@gmail.com?bcc=evil@x.com', {
      subject: 'Teste',
      text: 'Corpo',
    });
    expect(mailto.startsWith('mailto:pedroniella@gmail.combcc=evil@x.com?')).toBe(true);
  });
});
