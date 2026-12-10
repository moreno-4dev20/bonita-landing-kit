import type { ProductCategory } from '@/lib/product-schema';
import type { QuoteCatalogProduct, QuoteItem } from './list';
import {
  buildEmail,
  buildMailtoFallbackUrl,
  buildWhatsAppText,
  buildWhatsAppUrl,
  type QuoteOrder,
  type QuoteOrderItem,
} from './messages';
import { generateOrderReference } from './reference';
import { quoteFormSchema, type QuoteApiInput, type QuoteCustomerType } from './schema';

export interface QuoteFormValues {
  readonly nome: string;
  readonly whatsapp: string;
  readonly cidade: string;
  readonly tipoCliente: '' | QuoteCustomerType;
  readonly email: string;
  readonly copiaParaMim: boolean;
  readonly observacoes: string;
  readonly consentimento: boolean;
  readonly website: string;
}

export const INITIAL_QUOTE_FORM_VALUES: QuoteFormValues = {
  nome: '',
  whatsapp: '',
  cidade: '',
  tipoCliente: '',
  email: '',
  copiaParaMim: false,
  observacoes: '',
  consentimento: false,
  website: '',
};

export type QuoteFieldName =
  | 'nome'
  | 'whatsapp'
  | 'cidade'
  | 'tipoCliente'
  | 'email'
  | 'copiaParaMim'
  | 'observacoes'
  | 'consentimento';

export type QuoteFieldErrors = Partial<Record<QuoteFieldName, string>>;

export interface PreparedQuoteSubmission {
  readonly ref: string;
  readonly whatsappText: string;
  readonly whatsappUrl: string;
  readonly mailtoUrl: string;
  readonly apiPayload: QuoteApiInput;
  readonly itemCount: number;
  readonly totalUnits: number;
  readonly copiaParaMim: boolean;
}

export type PrepareQuoteResult =
  | { readonly ok: true; readonly submission: PreparedQuoteSubmission }
  | { readonly ok: false; readonly errors: QuoteFieldErrors };

export interface QuoteApiResponse {
  readonly ok: boolean;
  readonly ref?: string;
  readonly code?: string;
}

export interface PrepareQuoteOptions {
  readonly originUrl?: string;
  readonly createdAt?: Date;
  readonly whatsappNumber?: string;
  readonly fallbackEmail?: string;
  readonly random?: () => number;
}

export function resolveOrderItems(
  items: readonly QuoteItem[],
  products: readonly QuoteCatalogProduct[]
): QuoteOrderItem[] {
  const productById = new Map(products.map((product) => [product.id, product]));
  return items.flatMap((item) => {
    const product = productById.get(item.id);
    return product ? [{ product, qtd: item.qtd }] : [];
  });
}

export function extractQuoteFieldErrors(
  issues: ReadonlyArray<{ path: ReadonlyArray<string | number>; message: string }>
): QuoteFieldErrors {
  const errors: QuoteFieldErrors = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && !(field in errors)) {
      errors[field as QuoteFieldName] = issue.message;
    }
  }
  return errors;
}

export function validateSingleQuoteField(
  field: QuoteFieldName,
  values: QuoteFormValues
): string | undefined {
  const parsed = quoteFormSchema.safeParse(values);
  if (parsed.success) {
    return undefined;
  }
  const errors = extractQuoteFieldErrors(parsed.error.issues);
  return errors[field];
}

export function prepareQuoteSubmission(
  formValues: QuoteFormValues,
  items: readonly QuoteItem[],
  products: readonly QuoteCatalogProduct[],
  categories: readonly ProductCategory[],
  options: PrepareQuoteOptions = {}
): PrepareQuoteResult {
  const parsed = quoteFormSchema.safeParse(formValues);
  if (!parsed.success) {
    return {
      ok: false,
      errors: extractQuoteFieldErrors(parsed.error.issues),
    };
  }

  const orderItems = resolveOrderItems(items, products);
  if (orderItems.length === 0) {
    return {
      ok: false,
      errors: { nome: 'Adicione pelo menos um produto à lista antes de enviar.' },
    };
  }

  const data = parsed.data;
  const createdAt = options.createdAt ?? new Date();
  const ref = generateOrderReference({ date: createdAt, random: options.random });

  const order: QuoteOrder = {
    ref,
    nome: data.nome,
    whatsapp: data.whatsapp,
    cidade: data.cidade,
    tipoCliente: data.tipoCliente,
    email: data.email,
    observacoes: data.observacoes,
    items: orderItems,
    categories,
    originUrl: options.originUrl,
    createdAt,
  };

  const whatsappText = buildWhatsAppText(order);
  const whatsappUrl = buildWhatsAppUrl(whatsappText, options.whatsappNumber);
  const email = buildEmail(order);
  const mailtoUrl = buildMailtoFallbackUrl(
    options.fallbackEmail ?? process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '',
    email
  );

  const apiPayload: QuoteApiInput = {
    ref,
    nome: data.nome,
    whatsapp: data.whatsapp,
    cidade: data.cidade,
    tipoCliente: data.tipoCliente,
    email: data.email,
    copiaParaMim: data.copiaParaMim,
    observacoes: data.observacoes,
    itens: orderItems.map((item) => ({ id: item.product.id, qtd: item.qtd })),
    consentimento: data.consentimento,
    website: data.website,
  };

  const totalUnits = orderItems.reduce((sum, item) => sum + item.qtd, 0);

  return {
    ok: true,
    submission: {
      ref,
      whatsappText,
      whatsappUrl,
      mailtoUrl,
      apiPayload,
      itemCount: orderItems.length,
      totalUnits,
      copiaParaMim: data.copiaParaMim,
    },
  };
}

export function openWhatsAppWindow(
  url: string,
  openFn: typeof window.open | undefined = typeof window !== 'undefined'
    ? window.open.bind(window)
    : undefined
): boolean {
  if (!openFn) {
    return false;
  }

  try {
    const popup = openFn(url, '_blank', 'noopener,noreferrer');
    return Boolean(popup && !popup.closed);
  } catch {
    return false;
  }
}

export async function submitQuoteToApi(
  payload: QuoteApiInput,
  fetchImpl: typeof fetch = fetch
): Promise<QuoteApiResponse> {
  try {
    const response = await fetchImpl('/api/orcamento', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });

    const body = (await response.json().catch(() => null)) as Partial<QuoteApiResponse> | null;
    if (!response.ok || !body?.ok) {
      return {
        ok: false,
        code: typeof body?.code === 'string' ? body.code : 'REQUEST_FAILED',
      };
    }

    return {
      ok: true,
      ref: typeof body.ref === 'string' ? body.ref : payload.ref,
    };
  } catch {
    return { ok: false, code: 'NETWORK_ERROR' };
  }
}
