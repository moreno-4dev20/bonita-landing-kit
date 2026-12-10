import { describe, it, expect } from 'vitest';
import { MAX_QUOTE_ITEMS } from '@/features/quote/constants';
import {
  formatBrazilianPhone,
  isValidBrazilianPhone,
  normalizeBrazilianPhone,
  quoteApiSchema,
  quoteFormSchema,
} from '@/features/quote/schema';

const VALID_FORM = {
  nome: 'Maria Souza',
  whatsapp: '(71) 98612-5301',
  cidade: 'Salvador - Pituba',
  tipoCliente: 'Bar/restaurante' as const,
  email: '',
  copiaParaMim: false,
  observacoes: 'Entrega na sexta, se possível.',
  consentimento: true as const,
  website: '',
};

describe('quote schema validation', () => {
  it('normalizes and validates Brazilian phone numbers with or without +55', () => {
    expect(normalizeBrazilianPhone('+55 (71) 98612-5301')).toBe('71986125301');
    expect(normalizeBrazilianPhone('(55) 99999-1234')).toBe('55999991234');
    expect(formatBrazilianPhone('71986125301')).toBe('(71) 98612-5301');
    expect(formatBrazilianPhone('7133334444')).toBe('(71) 3333-4444');

    expect(isValidBrazilianPhone('(71) 98612-5301')).toBe(true);
    expect(isValidBrazilianPhone('(71) 3333-4444')).toBe(true);
    expect(isValidBrazilianPhone('00986125301')).toBe(false);
    expect(isValidBrazilianPhone('11111111111')).toBe(false);
    expect(isValidBrazilianPhone('7198612')).toBe(false);
  });

  it('validates form input and requires valid email when copiaParaMim is true', () => {
    const validResult = quoteFormSchema.safeParse(VALID_FORM);
    expect(validResult.success).toBe(true);
    if (validResult.success) {
      expect(validResult.data.whatsapp).toBe('71986125301');
    }

    const missingEmailForCopy = quoteFormSchema.safeParse({
      ...VALID_FORM,
      copiaParaMim: true,
      email: '',
    });
    expect(missingEmailForCopy.success).toBe(false);

    const invalidEmail = quoteFormSchema.safeParse({
      ...VALID_FORM,
      copiaParaMim: true,
      email: 'email-invalido',
    });
    expect(invalidEmail.success).toBe(false);

    const validWithCopy = quoteFormSchema.safeParse({
      ...VALID_FORM,
      copiaParaMim: true,
      email: 'maria@exemplo.com.br',
    });
    expect(validWithCopy.success).toBe(true);
  });

  it('requires consentimento=true and enforces API item limits', () => {
    const withoutConsent = quoteFormSchema.safeParse({
      ...VALID_FORM,
      consentimento: false,
    });
    expect(withoutConsent.success).toBe(false);

    const emptyItems = quoteApiSchema.safeParse({
      ...VALID_FORM,
      itens: [],
    });
    expect(emptyItems.success).toBe(false);

    const tooManyItems = quoteApiSchema.safeParse({
      ...VALID_FORM,
      itens: Array.from({ length: MAX_QUOTE_ITEMS + 1 }, (_, index) => ({
        id: `prod-${index + 1}`,
        qtd: 1,
      })),
    });
    expect(tooManyItems.success).toBe(false);

    const invalidQty = quoteApiSchema.safeParse({
      ...VALID_FORM,
      itens: [{ id: 'batata-vinagrete', qtd: 100 }],
    });
    expect(invalidQty.success).toBe(false);

    const duplicateItems = quoteApiSchema.safeParse({
      ...VALID_FORM,
      itens: [
        { id: 'batata-vinagrete', qtd: 1 },
        { id: 'batata-vinagrete', qtd: 2 },
      ],
    });
    expect(duplicateItems.success).toBe(false);
  });
});
