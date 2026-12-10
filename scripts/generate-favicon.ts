#!/usr/bin/env node
/**
 * Script para gerar favicon.ico a partir do símbolo da marca.
 * Como não temos ferramentas de imagem disponíveis, usamos um placeholder.
 * Em produção, usar: https://realfavicongenerator.net/
 */

import fs from 'fs';
import path from 'path';

// ICO mínimo 1x1 pixel (verde Bonita)
// Header ICO + 1 entrada de 16x16 com cor verde (#427802)
const icoBuffer = Buffer.from([
  // ICO Header
  0x00,
  0x00, // Reserved
  0x01,
  0x00, // Type (1 = ICO)
  0x01,
  0x00, // Count of images
  // Image Directory Entry
  0x10,
  0x00, // Width (16)
  0x10,
  0x00, // Height (16)
  0x00,
  0x00, // Color count
  0x00, // Reserved
  0x01,
  0x00, // Color planes
  0x20,
  0x00, // Bits per pixel (32)
  0x30,
  0x00,
  0x00,
  0x00, // Size of image data
  0x16,
  0x00,
  0x00,
  0x00, // Offset to image data
  // BMP Info Header (16x16, 32-bit)
  0x28,
  0x00,
  0x00,
  0x00, // Header size
  0x10,
  0x00,
  0x00,
  0x00, // Width
  0x20,
  0x00,
  0x00,
  0x00, // Height (doubled for AND mask)
  0x01,
  0x00, // Planes
  0x20,
  0x00, // Bits per pixel
  0x00,
  0x00,
  0x00,
  0x00, // Compression
  0x00,
  0x00,
  0x00,
  0x00, // Image size
  0x00,
  0x00,
  0x00,
  0x00, // X pixels per meter
  0x00,
  0x00,
  0x00,
  0x00, // Y pixels per meter
  0x00,
  0x00,
  0x00,
  0x00, // Colors used
  0x00,
  0x00,
  0x00,
  0x00, // Important colors
  // Simple green square (256 pixels × 4 bytes = 1024 bytes)
  ...Array(256)
    .fill(0)
    .flatMap(() => [0x02, 0x78, 0x42, 0xff]), // Verde #427802 com alpha
  // AND mask (all transparent)
  ...Array(128).fill(0),
]);

const outputPath = path.join(process.cwd(), 'public', 'favicon.ico');
fs.writeFileSync(outputPath, icoBuffer);

console.log('✅ favicon.ico criado em public/');
console.log('⏳ Nota: Este é um favicon genérico. Use realfavicongenerator.net em produção.');
