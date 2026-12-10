import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProductImage } from '@/components/ui/ProductImage';

describe('ProductImage Component', () => {
  it('should render image with src', () => {
    render(<ProductImage src="amendoim-pimenta.jpg" alt="Amendoim Pimenta" priority />);

    const img = screen.getByAltText('Amendoim Pimenta');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src');
  });

  it('should render placeholder when src is null', () => {
    render(<ProductImage src={null} alt="Produto sem foto" />);

    const container = screen.getByRole('img', { hidden: true });
    expect(container).toBeInTheDocument();
  });

  it('should use correct aspect ratio (4:5)', () => {
    const { container } = render(<ProductImage src="test.jpg" alt="Test" />);

    const wrapper = container.querySelector('[class*="aspect"]');
    expect(wrapper).toHaveClass('aspect-[4/5]');
  });

  it('should apply lazy loading by default', () => {
    render(<ProductImage src="test.jpg" alt="Test" />);

    const img = screen.getByAltText('Test');
    expect(img).toHaveAttribute('loading', 'lazy');
  });

  it('should apply priority loading when priority=true', () => {
    render(<ProductImage src="test.jpg" alt="Test" priority />);

    const img = screen.getByAltText('Test');
    expect(img).toHaveAttribute('loading', 'eager');
  });

  it('should use correct responsive sizes', () => {
    render(<ProductImage src="test.jpg" alt="Test" />);

    const img = screen.getByAltText('Test');
    expect(img).toHaveAttribute('sizes');
  });

  it('should normalize fotos/ prefix from products.json image paths', () => {
    render(<ProductImage src="fotos/amendoim-pimenta.jpg" alt="Amendoim Pimenta" />);

    const img = screen.getByAltText('Amendoim Pimenta');
    const srcAttr = img.getAttribute('src') ?? '';
    expect(srcAttr).toContain('amendoim-pimenta.jpg');
    expect(srcAttr).not.toContain('fotos');
  });

  it('should accept custom sizes prop', () => {
    const customSizes = '(max-width: 480px) 100px, (max-width: 1024px) 200px, 400px';
    render(<ProductImage src="test.jpg" alt="Test" sizes={customSizes} />);

    const img = screen.getByAltText('Test');
    expect(img).toHaveAttribute('sizes', customSizes);
  });
});
