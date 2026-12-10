import Image from 'next/image';

interface SymbolProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'verde' | 'branco' | 'vermelho';
}

const sizeMap = {
  sm: 32,
  md: 64,
  lg: 128,
};

const variantMap = {
  verde: '/symbol.svg',
  branco: '/assets/brand/simbolo-branco.svg',
  vermelho: '/assets/brand/simbolo-vermelho.svg',
};

export function Symbol({ size = 'md', variant = 'verde' }: SymbolProps): JSX.Element {
  const dimension = sizeMap[size];
  const src = variantMap[variant];

  return (
    <Image
      src={src}
      alt="Símbolo Bonita Alimentos"
      width={dimension}
      height={dimension}
      className="flex-shrink-0"
    />
  );
}
