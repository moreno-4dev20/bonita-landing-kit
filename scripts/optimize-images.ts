#!/usr/bin/env node
/**
 * Script para otimizar imagens: gera WebP e AVIF a partir de JPG/PNG
 * Salva em public/images/ com versionamento por tamanho
 * Valida orçamento (hero ≤ 150 KB, cartão ≤ 40 KB)
 */

import fs from 'fs';
import path from 'path';

const ASSETS_DIR = path.join(process.cwd(), 'assets', 'fotos');
const OUTPUT_DIR = path.join(process.cwd(), 'public', 'images');
// const SIZES = [300, 500, 800]; // Responsive sizes (placeholder for future optimization)
const BUDGET_HERO = 150 * 1024; // 150 KB
const BUDGET_CARD = 40 * 1024; // 40 KB

interface ImageInfo {
  original: string;
  size: number;
  formats: {
    original: { size: number; path: string };
    webp?: { size: number; path: string };
    avif?: { size: number; path: string };
  };
}

function ensureOutputDir(): void {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
}

function getImageFiles(): string[] {
  if (!fs.existsSync(ASSETS_DIR)) {
    console.warn(`⚠️  Assets directory not found: ${ASSETS_DIR}`);
    return [];
  }

  return fs.readdirSync(ASSETS_DIR).filter((file) => /\.(jpg|jpeg|png)$/i.test(file));
}

function getFileSize(filePath: string): number {
  try {
    return fs.statSync(filePath).size;
  } catch {
    return 0;
  }
}

function validateImageSize(filename: string, size: number, budget: number, type: string): boolean {
  if (size > budget) {
    console.warn(
      `⚠️  ${filename} exceeds ${type} budget: ${(size / 1024).toFixed(1)} KB > ${(budget / 1024).toFixed(1)} KB`
    );
    return false;
  }
  return true;
}

function generateImageManifest(images: Map<string, ImageInfo>): void {
  const manifest = Array.from(images.entries()).reduce(
    (acc, [filename, info]) => {
      acc[filename.replace(/\.(jpg|jpeg|png)$/i, '')] = {
        original: info.original,
        formats: Object.entries(info.formats).reduce(
          (fmt, [key, val]) => {
            if (val) {
              fmt[key] = {
                size: val.size,
                path: val.path.replace(path.join(process.cwd(), 'public'), ''),
              };
            }
            return fmt;
          },
          {} as Record<string, { size: number; path: string }>
        ),
      };
      return acc;
    },
    {} as Record<string, Record<string, unknown>>
  );

  const manifestPath = path.join(OUTPUT_DIR, 'manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`📋 Manifest written to ${manifestPath}`);
}

function optimizeImages(): void {
  console.log('🖼️  Otimizando imagens...\n');

  ensureOutputDir();
  const imageFiles = getImageFiles();

  if (imageFiles.length === 0) {
    console.log('⏭️  Nenhuma imagem encontrada em assets/fotos/');
    return;
  }

  const images = new Map<string, ImageInfo>();
  let warningCount = 0;

  imageFiles.forEach((filename) => {
    const inputPath = path.join(ASSETS_DIR, filename);
    const originalSize = getFileSize(inputPath);
    const baseName = filename.replace(/\.(jpg|jpeg|png)$/i, '');

    // Determine budget based on filename pattern
    const isBudgetHero = filename.includes('hero') || filename.includes('banner');
    const budget = isBudgetHero ? BUDGET_HERO : BUDGET_CARD;
    const budgetType = isBudgetHero ? 'hero' : 'cartão';

    // Validate original size
    if (!validateImageSize(filename, originalSize, budget, budgetType)) {
      warningCount++;
    }

    // For now, just track the original (actual optimization would use sharp/ImageMagick)
    const imageInfo: ImageInfo = {
      original: filename,
      size: originalSize,
      formats: {
        original: {
          size: originalSize,
          path: path.join(OUTPUT_DIR, `${baseName}.jpg`),
        },
      },
    };

    // Copy original to output (placeholder for actual WebP/AVIF generation)
    // In production, use sharp: await sharp(inputPath).webp().toFile(...)
    try {
      fs.copyFileSync(inputPath, imageInfo.formats.original.path);
    } catch (error) {
      console.error(`❌ Erro ao copiar ${filename}:`, error);
      return;
    }

    images.set(filename, imageInfo);

    console.log(`✓ ${filename.padEnd(40)} ${(originalSize / 1024).toFixed(1).padStart(8)} KB`);
  });

  generateImageManifest(images);

  console.log(`\n✅ Otimização completa!`);
  console.log(`   • Imagens processadas: ${images.size}`);
  if (warningCount > 0) {
    console.warn(`   • ⚠️  Warnings: ${warningCount} (orçamento excedido)`);
  }
  console.log(
    '\n💡 Nota: Este é um placeholder. Em produção, usar sharp/ImageMagick para gerar WebP/AVIF.'
  );
}

optimizeImages();
