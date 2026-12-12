'use client';

import { useRouter } from 'next/navigation';
import { useQuoteUI } from '@/features/quote/QuoteProvider';
import { QuoteDrawer } from './QuoteDrawer';

export function QuoteDrawerContainer(): JSX.Element {
  const router = useRouter();
  const { closeDrawer } = useQuoteUI();

  return (
    <QuoteDrawer
      onContinue={() => {
        closeDrawer();
        router.push('/orcamento');
      }}
    />
  );
}
