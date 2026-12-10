import type { Metadata } from 'next';
import { Alegreya_Sans, Nunito } from 'next/font/google';
import { QuoteDrawer } from '@/components/quote/QuoteDrawer';
import { toQuoteCatalogProducts } from '@/features/quote/list';
import { QuoteProvider } from '@/features/quote/QuoteProvider';
import { getActiveProducts, getCategories } from '@/lib/products';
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

export const metadata: Metadata = {
  title: 'Bonita Alimentos',
  description: 'Pimenta Bonita: amendoim crocante, conservas a vinagrete, petiscos e ovos.',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
  robots: 'index, follow',
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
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
          <QuoteDrawer />
        </QuoteProvider>
      </body>
    </html>
  );
}
