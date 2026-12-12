import type { Metadata } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://bonita-alimentos.com.br';
const COMPANY_NAME = 'Bonita Alimentos';
const DEFAULT_TITLE = 'Bonita Alimentos — Amendoim crocante, conservas e petiscos';
const DEFAULT_DESCRIPTION =
  'Amendoim crocante em vários sabores, conservas a vinagrete e petiscos. Monte sua lista e peça um orçamento pelo WhatsApp.';

export const metadataBase = new URL(SITE_URL);

export function createRootMetadata(): Metadata {
  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    metadataBase,
    robots: 'index, follow',
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      url: SITE_URL,
      siteName: COMPANY_NAME,
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      images: [
        {
          url: '/images/og-default.jpg',
          width: 1200,
          height: 630,
          alt: COMPANY_NAME,
          type: 'image/jpeg',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      images: ['/images/og-default.jpg'],
    },
    icons: {
      icon: '/favicon.ico?v=2',
      apple: '/apple-touch-icon.png?v=2',
    },
  };
}

export interface ProductMetadataOptions {
  productId: string;
  productName: string;
  productDescription: string;
  imageUrl?: string | null;
  slug: string;
  brand?: string;
}

export function createProductMetadata(options: ProductMetadataOptions): Metadata {
  const { productName, productDescription, imageUrl, slug } = options;
  const url = `${SITE_URL}/produtos/${slug}`;

  // Use fallback image if none provided
  const ogImage = imageUrl ? `/images/${imageUrl}` : '/images/og-default.jpg';

  return {
    title: `${productName} — ${COMPANY_NAME}`,
    description: productDescription,
    metadataBase,
    robots: 'index, follow',
    alternates: {
      canonical: url,
    },
    openGraph: {
      url,
      title: productName,
      description: productDescription,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: productName,
          type: 'image/jpeg',
        },
      ],
      siteName: COMPANY_NAME,
    },
    twitter: {
      title: productName,
      description: productDescription,
      images: [ogImage],
    },
  };
}

export function createJsonLd(type: 'Organization' | 'Product', data: Record<string, unknown>) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    ...data,
  };
}

// Pre-built organization JSON-LD (exported for use in schema scripts)
export const organizationJsonLd = createJsonLd('Organization', {
  name: COMPANY_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo.png`,
  description:
    'Amendoim crocante, conservas a vinagrete, petiscos e ovos de qualidade. Orçamentos pelo WhatsApp.',
  contactPoint: {
    '@type': 'ContactPoint',
    telephoneNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
      ? `+${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`
      : '+5571986125301',
    contactType: 'Sales',
  },
  sameAs: ['https://www.instagram.com/pimentabonita.oficial'],
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'BR',
    addressLocality: 'Salvador',
    addressRegion: 'BA',
  },
});

export interface ProductJsonLdData {
  productId: string;
  productName: string;
  productDescription: string;
  productImage?: string | null;
  brand?: string;
  category?: string;
  slug: string;
}

export function createProductJsonLd(data: ProductJsonLdData) {
  const { productName, productDescription, productImage, brand = COMPANY_NAME, slug } = data;

  const image = productImage ? `/images/${productImage}` : '/images/og-default.jpg';
  const url = `${SITE_URL}/produtos/${slug}`;

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: productName,
    description: productDescription,
    image: `${SITE_URL}${image}`,
    brand: {
      '@type': 'Brand',
      name: brand,
    },
    manufacturer: {
      '@type': 'Organization',
      name: brand === COMPANY_NAME ? COMPANY_NAME : 'Bonita Alimentos',
    },
    url,
  };

  // Add offers only if prices are enabled
  if (process.env.NEXT_PUBLIC_SHOW_PRICES === 'true') {
    jsonLd.offers = {
      '@type': 'Offer',
      url,
      priceCurrency: 'BRL',
      price: '0.00', // Placeholder – actual price from catalog
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: COMPANY_NAME,
      },
    };
  }

  return jsonLd;
}
