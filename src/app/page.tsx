import { Header } from '@/components/layout/Header';
import { Hero } from '@/components/layout/Hero';
import { Categories } from '@/components/layout/Categories';
import { HowToOrder } from '@/components/layout/HowToOrder';
import { About } from '@/components/layout/About';
import { Footer } from '@/components/layout/Footer';

export default function Home(): JSX.Element {
  return (
    <>
      <Header />
      <main id="conteudo-principal">
        <Hero />
        <Categories />
        <HowToOrder />
        <About />
      </main>
      <Footer />
    </>
  );
}
