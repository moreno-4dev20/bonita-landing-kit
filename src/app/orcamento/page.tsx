import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { QuoteCheckoutForm } from '@/components/quote/QuoteCheckoutForm';

export const metadata: Metadata = {
  title: 'Finalizar orçamento — Bonita Alimentos',
  description: 'Revise sua lista de produtos e envie seu pedido de orçamento pelo WhatsApp.',
  robots: 'noindex, follow',
};

export default function QuotePage(): JSX.Element {
  return (
    <>
      <Header />
      <main
        id="conteudo-principal"
        className="min-h-screen bg-bonita-cream-100 px-4 py-10 md:py-14"
      >
        <div className="container mx-auto">
          <QuoteCheckoutForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
