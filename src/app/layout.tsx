import type { Metadata, Viewport } from 'next';
import { Alegreya_Sans, Nunito } from 'next/font/google';
import { QuoteDrawerContainer } from '@/components/quote/QuoteDrawerContainer';
import { toQuoteCatalogProducts } from '@/features/quote/list';
import { QuoteProvider } from '@/features/quote/QuoteProvider';
import { getActiveProducts, getCategories } from '@/lib/products';
import { createRootMetadata } from '@/lib/metadata';
import '../styles/globals.css';

const alegreya = Alegreya_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700', '800'],
  variable: '--font-heading',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = createRootMetadata();

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): Promise<JSX.Element> {
  const [products, categories] = await Promise.all([getActiveProducts(), getCategories()]);
  const catalogProducts = toQuoteCatalogProducts(products);

  return (
    <html lang="pt-BR" className={`${alegreya.variable} ${nunito.variable}`}>
      <body>
        <QuoteProvider products={catalogProducts} categories={categories}>
          {children}
          <QuoteDrawerContainer />
        </QuoteProvider>
      </body>
    </html>
  );
}
