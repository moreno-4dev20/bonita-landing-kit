import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QuoteProvider, useQuoteUI } from '@/features/quote/QuoteProvider';
import { createQuoteStore } from '@/features/quote/store';
import type { QuoteStorageAdapter } from '@/features/quote/storage';
import type { QuoteCatalogProduct } from '@/features/quote/list';
import type { ProductCategory } from '@/lib/product-schema';
import { QuoteDrawer } from '@/components/quote/QuoteDrawer';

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
    id: 'linguica-calabresa-1-3kg',
    slug: 'linguica-calabresa-1-3kg',
    nome: 'Linguiça tipo calabresa a vinagrete',
    sabor: null,
    categoria: 'petiscos',
    marca: 'Jumirim',
    quantidade_texto: '1,3 kg',
    imagem: 'fotos/linguica-calabresa-vinagrete.jpg',
    ordem: 14,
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

function DrawerTrigger(): JSX.Element {
  const { openDrawer } = useQuoteUI();
  return (
    <button type="button" onClick={(event) => openDrawer(event.currentTarget)}>
      Abrir lista
    </button>
  );
}

describe('QuoteDrawer', () => {
  it('opens with focus inside dialog, closes on Escape, and returns focus to trigger', () => {
    const storage = createMemoryStorage();
    const store = createQuoteStore({ storage });

    render(
      <QuoteProvider products={PRODUCTS} categories={CATEGORIES} store={store} storage={storage}>
        <DrawerTrigger />
        <QuoteDrawer />
      </QuoteProvider>
    );

    const trigger = screen.getByRole('button', { name: 'Abrir lista' });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Fechar minha lista' })).toHaveFocus();
    expect(screen.getByText('Sua lista está vazia.')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('adjusts quantity, removes items, shows category summary, and supports clear with undo', () => {
    const storage = createMemoryStorage();
    const store = createQuoteStore({
      storage,
      initialItems: [
        { id: 'amendoim-pimenta', qtd: 2 },
        { id: 'linguica-calabresa-1-3kg', qtd: 1 },
      ],
    });
    const handleContinue = vi.fn();

    render(
      <QuoteProvider products={PRODUCTS} categories={CATEGORIES} store={store} storage={storage}>
        <DrawerTrigger />
        <QuoteDrawer onContinue={handleContinue} />
      </QuoteProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Abrir lista' }));

    expect(screen.getByText('Marca Jumirim')).toBeInTheDocument();
    expect(screen.getByText('2 produtos · 3 unidades')).toBeInTheDocument();
    expect(screen.getByLabelText('Resumo por categoria')).toHaveTextContent(
      'Amendoim crocante1 produto (2 unidades)'
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Aumentar quantidade de Amendoim crocante — Pimenta' })
    );
    expect(screen.getByText('2 produtos · 4 unidades')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Remover Linguiça tipo calabresa a vinagrete da lista' })
    );
    expect(screen.getByText('1 produto · 3 unidades')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Limpar lista' }));
    expect(screen.getByText('Sua lista está vazia.')).toBeInTheDocument();
    expect(screen.getByText('Lista limpa.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(screen.getByText('1 produto · 3 unidades')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(handleContinue).toHaveBeenCalledTimes(1);
  });

  it('traps Tab focus inside the drawer', () => {
    const storage = createMemoryStorage();
    const store = createQuoteStore({
      storage,
      initialItems: [{ id: 'amendoim-pimenta', qtd: 1 }],
    });

    render(
      <QuoteProvider products={PRODUCTS} categories={CATEGORIES} store={store} storage={storage}>
        <DrawerTrigger />
        <QuoteDrawer onContinue={vi.fn()} />
      </QuoteProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Abrir lista' }));

    const closeButton = screen.getByRole('button', { name: 'Fechar minha lista' });
    const continueButton = screen.getByRole('button', { name: 'Continuar' });

    closeButton.focus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(continueButton).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(closeButton).toHaveFocus();
  });
});
