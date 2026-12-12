import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { QuoteProvider } from '@/features/quote/QuoteProvider';
import { createQuoteStore } from '@/features/quote/store';
import type { QuoteStorageAdapter } from '@/features/quote/storage';
import type { QuoteCatalogProduct } from '@/features/quote/list';
import type { ProductCategory } from '@/lib/product-schema';
import { QuoteCheckoutForm } from '@/components/quote/QuoteCheckoutForm';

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
    categoria: 'amendoim',
    marca: 'Bonita',
    quantidade_texto: '2,1 kg',
    imagem: 'fotos/amendoim-pimenta.jpg',
    ordem: 1,
  },
  {
    id: 'salsicha-1-3kg',
    slug: 'salsicha-1-3kg',
    nome: 'Salsicha a vinagrete',
    sabor: null,
    categoria: 'petiscos',
    marca: 'Jumirim',
    quantidade_texto: '1,3 kg',
    imagem: 'fotos/salsicha-vinagrete.jpg',
    ordem: 15,
  },
];

function createMemoryStorage(): QuoteStorageAdapter {
  let saved: Array<{ id: string; qtd: number }> = [];
  return {
    read: () => saved,
    write: (items) => {
      saved = [...items];
    },
    subscribe: () => () => {},
  };
}

function fillValidForm(): void {
  fireEvent.change(screen.getByLabelText(/Nome/i), { target: { value: 'Maria Souza' } });
  fireEvent.change(screen.getByLabelText(/WhatsApp/i), { target: { value: '71986125301' } });
  fireEvent.change(screen.getByLabelText(/Cidade \/ bairro/i), {
    target: { value: 'Salvador - Pituba' },
  });
  fireEvent.change(screen.getByLabelText(/E-mail/i), {
    target: { value: 'maria@exemplo.com.br' },
  });
  act(() => {
    screen.getByLabelText(/Quero uma cópia/i).click();
    screen.getByLabelText(/Concordo em enviar estes dados/i).click();
  });
}

describe('QuoteCheckoutForm', () => {
  const originalOpen = window.open;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    window.open = originalOpen;
    globalThis.fetch = originalFetch;
  });

  it('renders empty state when quote list has no items', () => {
    const storage = createMemoryStorage();
    const store = createQuoteStore({ storage });

    render(
      <QuoteProvider products={PRODUCTS} categories={CATEGORIES} store={store} storage={storage}>
        <QuoteCheckoutForm />
      </QuoteProvider>
    );

    expect(screen.getByRole('heading', { name: 'Sua lista está vazia' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver catálogo' })).toHaveAttribute('href', '/catalogo');
  });

  it('validates required fields, focuses first invalid field, and links privacy policy', () => {
    const storage = createMemoryStorage();
    const store = createQuoteStore({
      storage,
      initialItems: [{ id: 'amendoim-pimenta', qtd: 2 }],
    });

    render(
      <QuoteProvider products={PRODUCTS} categories={CATEGORIES} store={store} storage={storage}>
        <QuoteCheckoutForm />
      </QuoteProvider>
    );

    expect(screen.getByRole('link', { name: 'Política de privacidade' })).toHaveAttribute(
      'href',
      '/privacidade'
    );

    fireEvent.submit(screen.getByRole('button', { name: 'Enviar orçamento' }).closest('form')!);

    const nomeInput = screen.getByLabelText(/Nome/i);
    expect(nomeInput).toHaveAttribute('aria-invalid', 'true');
    expect(nomeInput).toHaveFocus();
    expect(screen.getByText(/Informe seu nome/i)).toBeInTheDocument();
    expect(screen.getByText(/Confirme o consentimento/i)).toBeInTheDocument();
  });

  it('fires keepalive fetch before synchronous window.open, clears list with undo, and confirms email', async () => {
    const callOrder: string[] = [];
    const fetchMock = vi.fn().mockImplementation(() => {
      callOrder.push('fetch');
      return Promise.resolve({
        ok: true,
        json: async () => ({ ok: true, ref: 'ORC-20261212-ABCD' }),
      });
    });
    const openMock = vi.fn().mockImplementation(() => {
      callOrder.push('window.open');
      return { closed: false } as Window;
    });

    globalThis.fetch = fetchMock as unknown as typeof fetch;
    window.open = openMock as unknown as typeof window.open;

    const storage = createMemoryStorage();
    const store = createQuoteStore({
      storage,
      initialItems: [
        { id: 'amendoim-pimenta', qtd: 2 },
        { id: 'salsicha-1-3kg', qtd: 1 },
      ],
    });

    render(
      <QuoteProvider products={PRODUCTS} categories={CATEGORIES} store={store} storage={storage}>
        <QuoteCheckoutForm />
      </QuoteProvider>
    );

    fillValidForm();
    expect(screen.getByLabelText(/Concordo em enviar estes dados/i)).toBeChecked();
    fireEvent.submit(screen.getByRole('button', { name: 'Enviar orçamento' }).closest('form')!);

    expect(callOrder).toEqual(['fetch', 'window.open']);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/orcamento',
      expect.objectContaining({ method: 'POST', keepalive: true })
    );
    expect(openMock).toHaveBeenCalledWith(
      expect.stringContaining('https://wa.me/'),
      '_blank',
      'noopener,noreferrer'
    );

    expect(store.getState().items).toEqual([]);
    expect(screen.getByRole('heading', { name: 'Pedido de orçamento pronto' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Abrir WhatsApp de novo/i })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/')
    );
    expect(screen.getByRole('button', { name: /Copiar mensagem/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('ORC-20261212-ABCD')).toBeInTheDocument();
      expect(
        screen.getByText(/E-mail de registro enviado para a Bonita Alimentos/i)
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Desfazer limpeza da lista/i }));
    expect(store.getState().items).toHaveLength(2);
  });

  it('shows mailto fallback when email fails and alert when WhatsApp popup is blocked', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ ok: false, code: 'EMAIL_PROVIDER_ERROR' }),
    });
    const openMock = vi.fn().mockReturnValue(null);

    globalThis.fetch = fetchMock as unknown as typeof fetch;
    window.open = openMock as unknown as typeof window.open;

    const storage = createMemoryStorage();
    const store = createQuoteStore({
      storage,
      initialItems: [{ id: 'amendoim-pimenta', qtd: 1 }],
    });

    render(
      <QuoteProvider products={PRODUCTS} categories={CATEGORIES} store={store} storage={storage}>
        <QuoteCheckoutForm />
      </QuoteProvider>
    );

    fillValidForm();
    expect(screen.getByLabelText(/Concordo em enviar estes dados/i)).toBeChecked();
    fireEvent.submit(screen.getByRole('button', { name: 'Enviar orçamento' }).closest('form')!);

    expect(screen.getByRole('alert')).toHaveTextContent(/Pop-up bloqueado pelo navegador/i);

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Enviar por e-mail/i })).toHaveAttribute(
        'href',
        expect.stringContaining('mailto:')
      );
    });
  });
});
