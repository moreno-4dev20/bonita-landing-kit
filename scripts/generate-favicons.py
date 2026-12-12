#!/usr/bin/env python3
"""Generate favicon PNG files directly with PIL."""

from PIL import Image, ImageDraw
from pathlib import Path

def create_pepper_icon(size: int, bg_color=(255, 255, 255)) -> Image.Image:
    """Create a red pepper icon."""
    img = Image.new('RGB', (size, size), bg_color)
    draw = ImageDraw.Draw(img)

    # Scale factors
    scale = size / 200

    # Red pepper color
    red = '#DC2626'
    dark_red = '#B91C1C'
    green = '#16A34A'
    light_red = '#EF4444'

    # Stem (green, top center)
    stem_x = size // 2
    stem_y_top = int(20 * scale)
    stem_y_bottom = int(120 * scale)
    stem_width = int(6 * scale)

    # Draw stem
    draw.rectangle(
        [stem_x - stem_width, stem_y_top, stem_x + stem_width, stem_y_bottom],
        fill=green
    )

    # Pepper body (curved shape)
    # Using ellipse as base
    pepper_left = int(70 * scale)
    pepper_top = int(100 * scale)
    pepper_right = int(130 * scale)
    pepper_bottom = int(170 * scale)

    # Main pepper body
    draw.ellipse([pepper_left, pepper_top, pepper_right, pepper_bottom], fill=red, outline=dark_red)

    # Pepper point (bottom)
    point_left = int(95 * scale)
    point_right = int(105 * scale)
    point_top = int(140 * scale)
    point_bottom = int(180 * scale)
    draw.ellipse([point_left, point_top, point_right, point_bottom], fill=red)

    # Highlight/shine
    shine_left = int(85 * scale)
    shine_top = int(120 * scale)
    shine_right = int(105 * scale)
    shine_bottom = int(155 * scale)
    draw.ellipse([shine_left, shine_top, shine_right, shine_bottom], fill=light_red)

    return img

def generate_favicons():
    """Generate favicon PNG files."""
    output_dir = Path('./public')
    output_dir.mkdir(parents=True, exist_ok=True)

    sizes = [
        (16, 'favicon-16x16.png'),
        (32, 'favicon-32x32.png'),
        (48, 'favicon-48x48.png'),
        (180, 'apple-touch-icon.png'),
        (192, 'icon-192x192.png'),
        (512, 'icon-512x512.png'),
    ]

    print('Generating favicons...')

    for size, filename in sizes:
        img = create_pepper_icon(size)
        output_path = output_dir / filename
        img.save(output_path, 'PNG')
        print(f'✓ Generated {filename} ({size}x{size})')

    # Generate favicon.ico from 32x32 version
    img_32 = create_pepper_icon(32)
    ico_path = output_dir / 'favicon.ico'
    img_32.save(ico_path, 'ICO', sizes=[(16, 16), (32, 32), (48, 48)])
    print(f'✓ Generated favicon.ico')

    print('\n✓ All favicons generated successfully!')
    print('Generated files:')
    for _, filename in sizes:
        print(f'  - public/{filename}')
    print('  - public/favicon.ico')

if __name__ == '__main__':
    generate_favicons()
