import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ProductPage, { generateMetadata, generateStaticParams } from '@/app/produtos/[slug]/page';

const notFoundMock = vi.fn(() => {
  throw new Error('NEXT_NOT_FOUND');
});

vi.mock('next/navigation', () => ({
  notFound: () => notFoundMock(),
}));

describe('/produtos/[slug] page', () => {
  it('generates static params for all 19 active products and excludes unconfirmed items', async () => {
    const params = await generateStaticParams();
    const slugs = params.map((p) => p.slug);

    expect(slugs).toHaveLength(19);
    expect(slugs).toContain('amendoim-pimenta');
    expect(slugs).toContain('linguica-calabresa-280g');
    expect(slugs).not.toContain('biribiri-conserva');
  });

  it('generates metadata with real image or fallback and without internal notes', async () => {
    const amendoimMeta = await generateMetadata({
      params: Promise.resolve({ slug: 'amendoim-pimenta' }),
    });

    expect(amendoimMeta.title).toBe('Amendoim crocante — Pimenta — Bonita Alimentos');
    expect(amendoimMeta.alternates?.canonical).toContain('/produtos/amendoim-pimenta');
    expect(amendoimMeta.openGraph?.images).toBeDefined();
    if (Array.isArray(amendoimMeta.openGraph?.images)) {
      expect(amendoimMeta.openGraph.images[0]?.url).toContain('amendoim-pimenta');
      expect(amendoimMeta.openGraph.images[0]?.alt).toBe('Amendoim crocante — Pimenta');
    }
    expect(String(amendoimMeta.description)).not.toContain('rótulo único');

    // Product without image uses fallback
    const ovosMeta = await generateMetadata({
      params: Promise.resolve({ slug: 'ovos-caipira-duzia' }),
    });
    expect(ovosMeta.openGraph?.images).toBeDefined();
    if (Array.isArray(ovosMeta.openGraph?.images)) {
      expect(ovosMeta.openGraph.images[0]?.url).toContain('og-default.jpg');
      expect(ovosMeta.openGraph.images[0]?.alt).toBe('Ovos caipira — dúzia');
    }
  });

  it('renders product details and related products for an active slug', async () => {
    const element = await ProductPage({
      params: Promise.resolve({ slug: 'batata-vinagrete' }),
    });

    render(element);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Batata a vinagrete' })
    ).toBeInTheDocument();
    expect(screen.getByText(/Batata, cebola, flocos de alho/)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Produtos relacionados' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Cebola a vinagrete' })).toHaveAttribute(
      'href',
      '/produtos/cebola-vinagrete'
    );
  });

  it('calls notFound for unknown or unconfirmed slugs', async () => {
    await expect(
      ProductPage({ params: Promise.resolve({ slug: 'biribiri-conserva' }) })
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(notFoundMock).toHaveBeenCalled();
  });
});
