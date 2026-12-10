import type { Metadata } from 'next';
import { Alegreya_Sans, Nunito } from 'next/font/google';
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <html lang="pt-BR" className={`${alegreya.variable} ${nunito.variable}`}>
      <body>{children}</body>
    </html>
  );
}
