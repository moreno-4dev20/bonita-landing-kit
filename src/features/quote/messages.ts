import type { Product, ProductCategory } from '@/lib/product-schema';
import { getProductDisplayName } from '@/lib/catalog';
import { formatBrazilianPhone, normalizeBrazilianPhone } from './schema';

export const DEFAULT_WHATSAPP_NUMBER = '5571986125301';
export const WHATSAPP_MAX_LENGTH = 1800;

const OWN_BRAND = 'Bonita';
const UNCONFIRMED_BRAND = 'confirmar';

export interface QuoteOrderItem {
  readonly product: Pick<
    Product,
    'id' | 'nome' | 'sabor' | 'marca' | 'categoria' | 'quantidade_texto' | 'unidade_venda'
  >;
  readonly qtd: number;
}

export interface QuoteOrder {
  readonly ref: string;
  readonly nome: string;
  readonly whatsapp: string;
  readonly cidade: string;
  readonly tipoCliente?: string;
  readonly email?: string;
  readonly observacoes?: string;
  readonly items: readonly QuoteOrderItem[];
  readonly categories?: readonly ProductCategory[];
  readonly originUrl?: string;
  readonly createdAt?: Date;
}

export interface BuiltEmail {
  readonly subject: string;
  readonly text: string;
  readonly html: string;
  readonly replyTo?: string;
}

export interface BuildEmailOptions {
  readonly isCustomerCopy?: boolean;
}

interface PreparedEmailFields {
  readonly ref: string;
  readonly formattedDate: string;
  readonly nome: string;
  readonly cidade: string;
  readonly formattedPhone: string;
  readonly replyUrl: string | null;
  readonly customerType: string;
  readonly customerEmail: string;
  readonly notes: string;
  readonly safeOrigin: string | null;
  readonly introText: string;
  readonly subject: string;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeSingleLine(value: string): string {
  return value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function sanitizeMultiline(value: string): string {
  return value.replace(/\r\n?/g, '\n').trim();
}

function formatCompactMeasure(measure: string | null): string | null {
  if (!measure) {
    return null;
  }
  return measure.replace(/\blíquido\b/gi, 'líq.').replace(/\bdrenado\b/gi, 'dren.');
}

function getExternalBrandName(marca: string): string | null {
  if (marca === OWN_BRAND || marca === UNCONFIRMED_BRAND) {
    return null;
  }
  return marca;
}

function getExternalBrandSuffix(marca: string): string {
  const externalBrand = getExternalBrandName(marca);
  return externalBrand ? ` — marca ${externalBrand}` : '';
}

function formatWhatsAppItemLine(item: QuoteOrderItem): string {
  const displayName = getProductDisplayName(item.product);
  const compactMeasure = formatCompactMeasure(item.product.quantidade_texto);
  const measurePart = compactMeasure ? ` (${compactMeasure})` : '';
  const brandPart = getExternalBrandSuffix(item.product.marca);

  return `• ${item.qtd}× ${displayName}${measurePart}${brandPart}`;
}

function formatGroupedItemLabel(item: QuoteOrderItem): string {
  const baseLabel = item.product.sabor?.trim() || item.product.nome;
  const externalBrand = getExternalBrandName(item.product.marca);
  const brandPart = externalBrand ? ` (${externalBrand})` : '';
  return `${baseLabel}${brandPart} ×${item.qtd}`;
}

function buildGroupedCategoryLines(
  items: readonly QuoteOrderItem[],
  categories: readonly ProductCategory[] = []
): string[] {
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const grouped = new Map<string, QuoteOrderItem[]>();

  for (const item of items) {
    const list = grouped.get(item.product.categoria) ?? [];
    list.push(item);
    grouped.set(item.product.categoria, list);
  }

  const orderedCategoryIds = Array.from(grouped.keys()).sort((a, b) => {
    const orderA = categoryById.get(a)?.ordem ?? Number.MAX_SAFE_INTEGER;
    const orderB = categoryById.get(b)?.ordem ?? Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) {
      return orderA - orderB;
    }
    return a.localeCompare(b);
  });

  return orderedCategoryIds.map((categoryId) => {
    const categoryName = categoryById.get(categoryId)?.nome ?? categoryId;
    const categoryItems = grouped.get(categoryId) ?? [];
    const summary = categoryItems.map(formatGroupedItemLabel).join(', ');
    return `• ${categoryName}: ${summary}`;
  });
}

function buildWhatsAppHeaderLines(order: QuoteOrder): string[] {
  const lines = [
    'Olá, Bonita Alimentos! Quero um orçamento.',
    '',
    `*Pedido ${sanitizeSingleLine(order.ref)}*`,
    `Nome: ${sanitizeSingleLine(order.nome)}`,
    `Cidade/bairro: ${sanitizeSingleLine(order.cidade)}`,
  ];

  const normalizedPhone = normalizeBrazilianPhone(order.whatsapp);
  if (normalizedPhone.length > 0) {
    lines.push(`WhatsApp: ${formatBrazilianPhone(normalizedPhone)}`);
  }

  const customerType = order.tipoCliente ? sanitizeSingleLine(order.tipoCliente) : '';
  if (customerType.length > 0) {
    lines.push(`Tipo de cliente: ${customerType}`);
  }

  return lines;
}

function buildWhatsAppFooterLines(order: QuoteOrder): string[] {
  const lines: string[] = [];
  const notes = order.observacoes ? sanitizeMultiline(order.observacoes) : '';

  if (notes.length > 0) {
    lines.push('', `Observações: ${notes}`);
  }

  lines.push('', 'Enviado pelo site da Bonita.');
  return lines;
}

function assembleWhatsAppMessage(
  headerLines: readonly string[],
  itemLines: readonly string[],
  footerLines: readonly string[],
  itemCount: number
): string {
  return [...headerLines, '', `*Itens (${itemCount}):*`, ...itemLines, ...footerLines].join('\n');
}

function truncateToMaxLength(
  headerLines: readonly string[],
  groupedLines: readonly string[],
  footerLines: readonly string[],
  itemCount: number
): string {
  const splitNotice =
    '• ... (lista resumida pelo limite do WhatsApp — por favor, divida este pedido em dois envios).';

  const keptLines: string[] = [];
  for (const line of groupedLines) {
    const candidate = assembleWhatsAppMessage(
      headerLines,
      [...keptLines, line, splitNotice],
      footerLines,
      itemCount
    );
    if (candidate.length > WHATSAPP_MAX_LENGTH) {
      break;
    }
    keptLines.push(line);
  }

  const withNotice = assembleWhatsAppMessage(
    headerLines,
    [...keptLines, splitNotice],
    footerLines,
    itemCount
  );

  if (withNotice.length <= WHATSAPP_MAX_LENGTH) {
    return withNotice;
  }

  const minimalMessage = assembleWhatsAppMessage(headerLines, [splitNotice], [], itemCount);
  if (minimalMessage.length <= WHATSAPP_MAX_LENGTH) {
    return minimalMessage;
  }

  return minimalMessage.slice(0, WHATSAPP_MAX_LENGTH - 1).trimEnd() + '…';
}

export function buildWhatsAppText(order: QuoteOrder): string {
  const headerLines = buildWhatsAppHeaderLines(order);
  const footerLines = buildWhatsAppFooterLines(order);
  const detailedLines = order.items.map(formatWhatsAppItemLine);

  const detailedMessage = assembleWhatsAppMessage(
    headerLines,
    detailedLines,
    footerLines,
    order.items.length
  );

  if (detailedMessage.length <= WHATSAPP_MAX_LENGTH) {
    return detailedMessage;
  }

  const groupedLines = buildGroupedCategoryLines(order.items, order.categories);
  const groupedMessage = assembleWhatsAppMessage(
    headerLines,
    groupedLines,
    footerLines,
    order.items.length
  );

  if (groupedMessage.length <= WHATSAPP_MAX_LENGTH) {
    return groupedMessage;
  }

  return truncateToMaxLength(headerLines, groupedLines, footerLines, order.items.length);
}

export function buildWhatsAppUrl(
  text: string,
  whatsappNumber: string = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? DEFAULT_WHATSAPP_NUMBER
): string {
  const digits = whatsappNumber.replace(/\D/g, '') || DEFAULT_WHATSAPP_NUMBER;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildMailtoFallbackUrl(
  toEmail: string,
  email: Pick<BuiltEmail, 'subject' | 'text'>
): string {
  const cleanEmail = sanitizeSingleLine(toEmail).replace(/[?&#\s]/g, '');
  const params = new URLSearchParams({
    subject: email.subject,
    body: email.text,
  });
  return `mailto:${cleanEmail}?${params.toString().replace(/\+/g, '%20')}`;
}

function formatOrderDateTime(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Bahia',
  }).format(date);
}

function getSafeHttpUrl(rawUrl?: string): string | null {
  if (!rawUrl) {
    return null;
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function buildCustomerWhatsAppReplyUrl(rawPhone: string): string | null {
  const digits = normalizeBrazilianPhone(rawPhone);
  if (digits.length < 10) {
    return null;
  }
  return `https://wa.me/55${digits}`;
}

function sanitizeSingleEmailAddress(rawEmail?: string): string {
  if (!rawEmail) {
    return '';
  }
  const cleaned = sanitizeSingleLine(rawEmail);
  if (!cleaned || /[\s,;<>]/.test(cleaned) || !cleaned.includes('@')) {
    return '';
  }
  return cleaned;
}

function prepareEmailFields(order: QuoteOrder, isCustomerCopy: boolean): PreparedEmailFields {
  const ref = sanitizeSingleLine(order.ref);
  const nome = sanitizeSingleLine(order.nome);
  const cidade = sanitizeSingleLine(order.cidade);
  const phoneDigits = normalizeBrazilianPhone(order.whatsapp);

  return {
    ref,
    formattedDate: formatOrderDateTime(order.createdAt ?? new Date()),
    nome,
    cidade,
    formattedPhone: formatBrazilianPhone(phoneDigits),
    replyUrl: buildCustomerWhatsAppReplyUrl(order.whatsapp),
    customerType: order.tipoCliente ? sanitizeSingleLine(order.tipoCliente) : '',
    customerEmail: sanitizeSingleEmailAddress(order.email),
    notes: order.observacoes ? sanitizeMultiline(order.observacoes) : '',
    safeOrigin: getSafeHttpUrl(order.originUrl),
    introText: isCustomerCopy
      ? 'Recebemos seu pedido de orçamento. Responderemos pelo WhatsApp.'
      : 'Novo pedido de orçamento recebido pelo site da Bonita Alimentos.',
    subject: isCustomerCopy
      ? `Cópia do orçamento ${ref} — Bonita Alimentos`
      : `Orçamento ${ref} — ${nome} (${cidade})`,
  };
}

function buildEmailText(fields: PreparedEmailFields, items: readonly QuoteOrderItem[]): string {
  const lines: string[] = [
    fields.introText,
    '',
    `Referência: ${fields.ref}`,
    `Data/hora: ${fields.formattedDate}`,
    `Nome: ${fields.nome}`,
    `WhatsApp: ${fields.formattedPhone}${fields.replyUrl ? ` (${fields.replyUrl})` : ''}`,
    `Cidade/bairro: ${fields.cidade}`,
  ];

  if (fields.customerType) {
    lines.push(`Tipo de cliente: ${fields.customerType}`);
  }
  if (fields.customerEmail) {
    lines.push(`E-mail: ${fields.customerEmail}`);
  }
  if (fields.safeOrigin) {
    lines.push(`Origem: ${fields.safeOrigin}`);
  }

  lines.push('', `Itens (${items.length}):`);
  for (const item of items) {
    const displayName = getProductDisplayName(item.product);
    const brandPart = getExternalBrandSuffix(item.product.marca);
    const measurePart = item.product.quantidade_texto ? ` (${item.product.quantidade_texto})` : '';
    lines.push(`- ${item.qtd}× ${displayName}${measurePart}${brandPart}`);
  }

  if (fields.notes) {
    lines.push('', `Observações: ${fields.notes}`);
  }

  return lines.join('\n');
}

function buildEmailHtml(fields: PreparedEmailFields, items: readonly QuoteOrderItem[]): string {
  const ref = escapeHtml(fields.ref);
  const nome = escapeHtml(fields.nome);
  const cidade = escapeHtml(fields.cidade);
  const formattedPhone = escapeHtml(fields.formattedPhone);
  const customerType = fields.customerType ? escapeHtml(fields.customerType) : '';
  const customerEmail = fields.customerEmail ? escapeHtml(fields.customerEmail) : '';
  const notes = fields.notes ? escapeHtml(fields.notes).replace(/\n/g, '<br />') : '';

  const itemRows = items
    .map((item) => {
      const displayName = escapeHtml(getProductDisplayName(item.product));
      const externalBrand = getExternalBrandName(item.product.marca);
      const brandHtml = externalBrand
        ? ` <span style="color:#4D4D4D;">(Marca ${escapeHtml(externalBrand)})</span>`
        : '';
      const measure = escapeHtml(item.product.quantidade_texto ?? '—');

      return `<tr>
        <td style="padding:8px 12px;border-bottom:1px solid #EAF4DC;">${displayName}${brandHtml}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #EAF4DC;">${measure}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #EAF4DC;text-align:right;font-weight:700;">${item.qtd}</td>
      </tr>`;
    })
    .join('');

  const whatsappHtml = fields.replyUrl
    ? `<a href="${escapeHtml(fields.replyUrl)}" style="color:#427802;font-weight:700;">${formattedPhone}</a>`
    : formattedPhone;

  return `<!doctype html>
<html lang="pt-BR">
  <body style="margin:0;padding:24px;background-color:#FAF0E6;color:#1B1B1B;font-family:Arial,sans-serif;line-height:1.5;">
    <div style="max-width:640px;margin:0 auto;background-color:#FFFFFF;border:1px solid #EAF4DC;border-radius:12px;padding:24px;">
      <h1 style="margin:0 0 8px;font-size:20px;color:#1F3D00;">Pedido de orçamento ${ref}</h1>
      <p style="margin:0 0 20px;color:#4D4D4D;">${escapeHtml(fields.introText)}</p>

      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:14px;">
        <tbody>
          <tr><td style="padding:4px 0;font-weight:700;width:140px;">Referência:</td><td>${ref}</td></tr>
          <tr><td style="padding:4px 0;font-weight:700;">Data/hora:</td><td>${escapeHtml(fields.formattedDate)}</td></tr>
          <tr><td style="padding:4px 0;font-weight:700;">Nome:</td><td>${nome}</td></tr>
          <tr><td style="padding:4px 0;font-weight:700;">WhatsApp:</td><td>${whatsappHtml}</td></tr>
          <tr><td style="padding:4px 0;font-weight:700;">Cidade/bairro:</td><td>${cidade}</td></tr>
          ${customerType ? `<tr><td style="padding:4px 0;font-weight:700;">Tipo de cliente:</td><td>${customerType}</td></tr>` : ''}
          ${customerEmail ? `<tr><td style="padding:4px 0;font-weight:700;">E-mail:</td><td>${customerEmail}</td></tr>` : ''}
          ${fields.safeOrigin ? `<tr><td style="padding:4px 0;font-weight:700;">Origem:</td><td><a href="${escapeHtml(fields.safeOrigin)}" style="color:#427802;">${escapeHtml(fields.safeOrigin)}</a></td></tr>` : ''}
        </tbody>
      </table>

      <h2 style="margin:0 0 10px;font-size:16px;color:#1F3D00;">Itens (${items.length})</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px;">
        <thead>
          <tr style="background-color:#EAF4DC;color:#1F3D00;text-align:left;">
            <th style="padding:8px 12px;">Produto</th>
            <th style="padding:8px 12px;">Medida</th>
            <th style="padding:8px 12px;text-align:right;">Qtd</th>
          </tr>
        </thead>
        <tbody>
          ${itemRows}
        </tbody>
      </table>

      ${
        notes
          ? `<div style="background-color:#FAF0E6;border-radius:8px;padding:12px 16px;font-size:14px;">
              <strong>Observações:</strong><br />${notes}
            </div>`
          : ''
      }
    </div>
  </body>
</html>`;
}

export function buildEmail(order: QuoteOrder, options: BuildEmailOptions = {}): BuiltEmail {
  const isCustomerCopy = options.isCustomerCopy ?? false;
  const fields = prepareEmailFields(order, isCustomerCopy);

  return {
    subject: fields.subject,
    text: buildEmailText(fields, order.items),
    html: buildEmailHtml(fields, order.items),
    ...(fields.customerEmail && !isCustomerCopy ? { replyTo: fields.customerEmail } : {}),
  };
}
