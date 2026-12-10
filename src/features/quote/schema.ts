import { z } from 'zod';
import { MAX_ITEM_QTY, MAX_QUOTE_ITEMS, MIN_ITEM_QTY } from './constants';
import { isValidOrderReference } from './reference';

export const CUSTOMER_TYPES = [
  'Bar/restaurante',
  'Mercado/revenda',
  'Consumidor final',
  'Outro',
] as const;

export type QuoteCustomerType = (typeof CUSTOMER_TYPES)[number];

export const MAX_NAME_LENGTH = 80;
export const MIN_NAME_LENGTH = 2;
export const MAX_CITY_LENGTH = 80;
export const MIN_CITY_LENGTH = 2;
export const MAX_EMAIL_LENGTH = 120;
export const MAX_NOTES_LENGTH = 500;

const EMAIL_VALIDATOR = z.string().email('Informe um e-mail válido.');

export function normalizeBrazilianPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) {
    return digits.slice(2);
  }
  return digits;
}

export function isValidBrazilianPhone(rawPhone: string): boolean {
  const digits = normalizeBrazilianPhone(rawPhone);
  if (!/^[1-9]{2}\d{8,9}$/.test(digits)) {
    return false;
  }
  // Rejeita sequências triviais de um único dígito repetido (ex.: 11111111111)
  return !/^(\d)\1+$/.test(digits);
}

export function formatBrazilianPhone(rawPhone: string): string {
  const digits = normalizeBrazilianPhone(rawPhone);
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return rawPhone.trim();
}

const quoteBaseFields = {
  nome: z
    .string()
    .trim()
    .min(MIN_NAME_LENGTH, `Informe seu nome (mínimo ${MIN_NAME_LENGTH} caracteres).`)
    .max(MAX_NAME_LENGTH, `Nome deve ter no máximo ${MAX_NAME_LENGTH} caracteres.`),
  whatsapp: z
    .string()
    .trim()
    .transform(normalizeBrazilianPhone)
    .refine(isValidBrazilianPhone, 'Informe um WhatsApp válido com DDD (10 ou 11 dígitos).'),
  cidade: z
    .string()
    .trim()
    .min(MIN_CITY_LENGTH, `Informe sua cidade ou bairro (mínimo ${MIN_CITY_LENGTH} caracteres).`)
    .max(MAX_CITY_LENGTH, `Cidade/bairro deve ter no máximo ${MAX_CITY_LENGTH} caracteres.`),
  tipoCliente: z
    .enum(['', ...CUSTOMER_TYPES])
    .optional()
    .default(''),
  email: z
    .string()
    .trim()
    .max(MAX_EMAIL_LENGTH, `E-mail deve ter no máximo ${MAX_EMAIL_LENGTH} caracteres.`)
    .optional()
    .default(''),
  copiaParaMim: z.boolean().optional().default(false),
  observacoes: z
    .string()
    .trim()
    .max(MAX_NOTES_LENGTH, `Observações devem ter no máximo ${MAX_NOTES_LENGTH} caracteres.`)
    .optional()
    .default(''),
  consentimento: z.literal(true, {
    errorMap: () => ({
      message: 'Confirme o consentimento para enviar o pedido de orçamento.',
    }),
  }),
  website: z.string().optional().default(''),
};

function validateEmailAndCopy(
  data: { email: string; copiaParaMim: boolean },
  ctx: z.RefinementCtx
): void {
  if (data.copiaParaMim && data.email.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['email'],
      message: 'Informe seu e-mail para receber uma cópia do orçamento.',
    });
    return;
  }

  if (data.email.length > 0 && !EMAIL_VALIDATOR.safeParse(data.email).success) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['email'],
      message: 'Informe um e-mail válido.',
    });
  }
}

export const quoteFormSchema = z.object(quoteBaseFields).superRefine(validateEmailAndCopy);

export const quoteApiItemSchema = z.object({
  id: z.string().trim().min(1, 'ID do produto é obrigatório.').max(100),
  qtd: z
    .number()
    .int('Quantidade deve ser um número inteiro.')
    .min(MIN_ITEM_QTY, `Quantidade mínima é ${MIN_ITEM_QTY}.`)
    .max(MAX_ITEM_QTY, `Quantidade máxima é ${MAX_ITEM_QTY}.`),
});

export const quoteApiSchema = z
  .object({
    ...quoteBaseFields,
    ref: z
      .string()
      .trim()
      .refine(isValidOrderReference, 'Referência do pedido inválida.')
      .optional(),
    itens: z
      .array(quoteApiItemSchema)
      .min(1, 'Adicione pelo menos um item à lista.')
      .max(MAX_QUOTE_ITEMS, `Máximo de ${MAX_QUOTE_ITEMS} itens distintos por pedido.`)
      .refine(
        (items) => new Set(items.map((item) => item.id)).size === items.length,
        'Não envie itens duplicados na lista.'
      ),
  })
  .superRefine(validateEmailAndCopy);

export type QuoteFormInput = z.input<typeof quoteFormSchema>;
export type QuoteFormData = z.infer<typeof quoteFormSchema>;
export type QuoteApiInput = z.input<typeof quoteApiSchema>;
export type QuoteApiData = z.infer<typeof quoteApiSchema>;
