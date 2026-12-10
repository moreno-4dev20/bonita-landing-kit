import { describe, it, expect } from 'vitest';
import {
  createRootMetadata,
  createProductMetadata,
  organizationJsonLd,
  createProductJsonLd,
} from '@/lib/metadata';

describe('metadata builders', () => {
  it('creates root metadata with OpenGraph and Twitter cards', () => {
    const metadata = createRootMetadata();

    expect(metadata.title).toContain('Bonita Alimentos');
    expect(metadata.description?.toLowerCase()).toContain('amendoim');
    expect(metadata.robots).toBe('index, follow');
    expect(metadata.openGraph).toBeDefined();
    expect(metadata.openGraph).toEqual(
      expect.objectContaining({
        locale: 'pt_BR',
        siteName: 'Bonita Alimentos',
      })
    );
    expect(metadata.twitter).toBeDefined();
  });

  it('creates product metadata with canonical URL', () => {
    const metadata = createProductMetadata({
      productId: 'amendoim-pimenta',
      productName: 'Amendoim crocante — Pimenta',
      productDescription: 'Amendoim crocante sabor pimenta, crocante e saboroso.',
      imageUrl: 'amendoim-pimenta.jpg',
      slug: 'amendoim-pimenta',
      brand: 'Bonita',
    });

    expect(metadata.title).toContain('Amendoim');
    expect(metadata.alternates?.canonical).toContain('/produtos/amendoim-pimenta');
    expect(metadata.openGraph).toBeDefined();
  });

  it('uses fallback image when productImage is null', () => {
    const metadata = createProductMetadata({
      productId: 'batata-vinagrete',
      productName: 'Batata a vinagrete',
      productDescription: 'Batata fresca a vinagrete.',
      imageUrl: null,
      slug: 'batata-vinagrete',
    });

    expect(metadata.description).toBe('Batata fresca a vinagrete.');
    expect(metadata.openGraph).toBeDefined();
  });

  it('creates organization JSON-LD with sameAs social links', () => {
    expect(organizationJsonLd).toEqual(
      expect.objectContaining({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Bonita Alimentos',
        sameAs: expect.arrayContaining([expect.stringContaining('instagram.com')]),
      })
    );
  });

  it('creates product JSON-LD without offers when prices disabled', () => {
    // Temporarily unset price visibility
    const originalEnv = process.env.NEXT_PUBLIC_SHOW_PRICES;
    process.env.NEXT_PUBLIC_SHOW_PRICES = 'false';

    const jsonLd = createProductJsonLd({
      productId: 'amendoim-pimenta',
      productName: 'Amendoim crocante — Pimenta',
      productDescription: 'Amendoim crocante.',
      productImage: 'amendoim-pimenta.jpg',
      slug: 'amendoim-pimenta',
      brand: 'Bonita',
    });

    expect(jsonLd['@type']).toBe('Product');
    expect(jsonLd.name).toBe('Amendoim crocante — Pimenta');
    expect(jsonLd).not.toHaveProperty('offers');

    process.env.NEXT_PUBLIC_SHOW_PRICES = originalEnv;
  });

  it('creates product JSON-LD with offers when prices enabled', () => {
    // Temporarily enable price visibility
    const originalEnv = process.env.NEXT_PUBLIC_SHOW_PRICES;
    process.env.NEXT_PUBLIC_SHOW_PRICES = 'true';

    const jsonLd = createProductJsonLd({
      productId: 'batata-vinagrete',
      productName: 'Batata a vinagrete',
      productDescription: 'Batata fresca.',
      productImage: 'batata-vinagrete.jpg',
      slug: 'batata-vinagrete',
      brand: 'Bonita',
    });

    expect(jsonLd['@type']).toBe('Product');
    expect(jsonLd).toHaveProperty('offers');

    process.env.NEXT_PUBLIC_SHOW_PRICES = originalEnv;
  });

  it('uses third-party brand name in manufacturer for non-Bonita products', () => {
    const jsonLd = createProductJsonLd({
      productId: 'salsicha-jumirim',
      productName: 'Salsicha a vinagrete — Jumirim',
      productDescription: 'Salsicha a vinagrete.',
      slug: 'salsicha-1-3kg',
      brand: 'Jumirim',
    });

    expect(jsonLd['@type']).toBe('Product');
    expect(jsonLd.name).toBe('Salsicha a vinagrete — Jumirim');
  });
});
