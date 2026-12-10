import Image from 'next/image';
import { normalizeProductImagePath } from '@/lib/catalog';
import { Symbol } from './Symbol';

interface ProductImageProps {
  src: string | null;
  alt: string;
  priority?: boolean;
  sizes?: string;
}

export function ProductImage({
  src,
  alt,
  priority = false,
  sizes = '(max-width: 640px) 300px, (max-width: 1024px) 500px, 800px',
}: ProductImageProps): JSX.Element {
  // If no image, show placeholder (symbol)
  if (!src) {
    return (
      <div className="flex aspect-[4/5] w-full items-center justify-center rounded-lg bg-bonita-cream-100">
        <Symbol size="lg" variant="verde" />
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-bonita-cream-100">
      <Image
        src={normalizeProductImagePath(src)}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover"
        loading={priority ? 'eager' : 'lazy'}
      />
    </div>
  );
}
