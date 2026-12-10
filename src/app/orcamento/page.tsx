'use client';

import { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2, Mail, MessageCircle } from 'lucide-react';
import { useQuoteStoreSelector, useQuoteUI } from '@/features/quote/QuoteProvider';
import {
  openWhatsAppWindow,
  prepareQuoteSubmission,
  submitQuoteToApi,
  INITIAL_QUOTE_FORM_VALUES,
  type QuoteFormValues,
} from '@/features/quote/submit';
import { validateSingleQuoteField } from '@/features/quote/submit';
import { CUSTOMER_TYPES } from '@/features/quote/schema';

type SubmissionState = 'idle' | 'submitting' | 'success' | 'error' | 'popup_blocked';

interface QuoteFormState extends QuoteFormValues {
  errors: Partial<Record<keyof QuoteFormValues, string>>;
}

export default function QuotePage(): JSX.Element {
  const { products, categories } = useQuoteUI();
  const items = useQuoteStoreSelector((state) => state.items);

  const [formState, setFormState] = useState<QuoteFormState>({
    ...INITIAL_QUOTE_FORM_VALUES,
    errors: {},
  });

  const [submissionState, setSubmissionState] = useState<SubmissionState>('idle');
  const [submissionRef, setSubmissionRef] = useState<string>('');
  const [submissionError, setSubmissionError] = useState<string>('');
  const submissionInProgressRef = useRef(false);

  const handleFormChange = useCallback((field: keyof QuoteFormValues, value: unknown) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
      errors: { ...prev.errors, [field]: undefined },
    }));
  }, []);

  const handleFieldBlur = useCallback(
    (field: keyof QuoteFormValues) => {
      if (field === 'website') {
        return;
      }
      const error = validateSingleQuoteField(field, formState);
      setFormState((prev) => ({
        ...prev,
        errors: { ...prev.errors, [field]: error },
      }));
    },
    [formState]
  );

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();

      if (submissionInProgressRef.current) {
        return;
      }

      submissionInProgressRef.current = true;
      setSubmissionState('submitting');
      setSubmissionError('');

      try {
        const preparation = prepareQuoteSubmission(formState, items, products, categories, {
          originUrl: typeof window !== 'undefined' ? window.location.href : undefined,
        });

        if (!preparation.ok) {
          setFormState((prev) => ({
            ...prev,
            errors: preparation.errors,
          }));
          setSubmissionState('idle');
          submissionInProgressRef.current = false;
          return;
        }

        const { submission } = preparation;

        // Step 1: Open WhatsApp (synchronous, don't wait for response)
        const whatsappOpened = openWhatsAppWindow(submission.whatsappUrl);
        if (!whatsappOpened) {
          setSubmissionState('popup_blocked');
          submissionInProgressRef.current = false;
          return;
        }

        // Step 2: Submit API request with keepalive (async, fire and forget for now)
        const apiResult = await submitQuoteToApi(submission.apiPayload);

        // Step 3: Show confirmation
        if (apiResult.ok) {
          setSubmissionRef(apiResult.ref ?? submission.ref);
          setSubmissionState('success');
        } else {
          setSubmissionError(
            apiResult.code === 'NETWORK_ERROR'
              ? 'Não conseguimos enviar o pedido. Verifique sua conexão.'
              : 'Houve um erro ao processar seu pedido. Tente novamente.'
          );
          setSubmissionState('error');
        }
      } catch {
        setSubmissionError('Algo deu errado. Tente novamente.');
        setSubmissionState('error');
      } finally {
        submissionInProgressRef.current = false;
      }
    },
    [formState, items, products, categories]
  );

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-bonita-cream-100 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md text-center">
          <div className="mb-6 inline-flex items-center justify-center rounded-full bg-bonita-green-100 p-4">
            <MessageCircle className="h-8 w-8 text-bonita-green-700" aria-hidden="true" />
          </div>
          <h1 className="mb-3 font-heading text-2xl font-bold text-bonita-green-900">
            Sua lista está vazia
          </h1>
          <p className="mb-8 text-bonita-gray-700">
            Adicione produtos no catálogo para montar seu pedido de orçamento.
          </p>
          <Link
            href="/catalogo"
            className="inline-flex items-center justify-center rounded-pill bg-bonita-green-700 px-6 py-3 font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
          >
            Ver catálogo
          </Link>
        </div>
      </main>
    );
  }

  if (submissionState === 'success') {
    return (
      <main className="min-h-screen bg-bonita-cream-100 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md">
          <div className="mb-6 inline-flex items-center justify-center rounded-full bg-bonita-green-100 p-4">
            <CheckCircle2 className="h-8 w-8 text-bonita-green-700" aria-hidden="true" />
          </div>
          <h1 className="mb-2 font-heading text-2xl font-bold text-bonita-green-900">Obrigado!</h1>
          <p className="mb-6 text-bonita-gray-700">
            Seu pedido de orçamento foi enviado com sucesso.
          </p>
          <p className="mb-8 rounded-card bg-bonita-green-50 p-4 text-sm font-semibold text-bonita-green-900">
            Referência: <span className="font-mono">{submissionRef}</span>
          </p>
          <p className="mb-6 text-sm text-bonita-gray-700">
            Responderemos pelo WhatsApp em breve. Fique atento às mensagens.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-pill bg-bonita-green-700 px-6 py-3 font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
          >
            Voltar ao início
          </Link>
        </div>
      </main>
    );
  }

  if (submissionState === 'popup_blocked') {
    const preparation = prepareQuoteSubmission(formState, items, products, categories);
    const mailtoUrl = preparation.ok ? preparation.submission.mailtoUrl : '/catalogo';

    return (
      <main className="min-h-screen bg-bonita-cream-100 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md">
          <div className="mb-6 inline-flex items-center justify-center rounded-full bg-bonita-red-100 p-4">
            <AlertTriangle className="h-8 w-8 text-bonita-red-700" aria-hidden="true" />
          </div>
          <h1 className="mb-3 font-heading text-2xl font-bold text-bonita-green-900">
            Pop-up bloqueado
          </h1>
          <p className="mb-6 text-bonita-gray-700">
            Seu navegador bloqueou a abertura do WhatsApp. Escolha uma opção para continuar:
          </p>
          <div className="space-y-3">
            <a
              href={mailtoUrl}
              className="flex items-center justify-center gap-2 rounded-pill bg-bonita-blue-600 px-6 py-3 font-semibold text-bonita-white transition-colors hover:bg-bonita-blue-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-blue-900"
            >
              <Mail className="h-5 w-5" aria-hidden="true" />
              Enviar por e-mail
            </a>
            <button
              type="button"
              onClick={() => setSubmissionState('idle')}
              className="w-full rounded-pill border border-bonita-green-700 bg-bonita-white px-6 py-3 font-semibold text-bonita-green-700 transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
            >
              Voltar ao formulário
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bonita-cream-100 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-2 font-heading text-3xl font-bold text-bonita-green-900">
          Pedido de orçamento
        </h1>
        <p className="mb-12 text-bonita-gray-700">
          Preencha seus dados para receber uma cotação personalizada.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Nome */}
          <div>
            <label htmlFor="nome" className="mb-2 block font-semibold text-bonita-ink">
              Nome completo <span className="text-bonita-red-700">*</span>
            </label>
            <input
              id="nome"
              type="text"
              value={formState.nome}
              onChange={(e) => handleFormChange('nome', e.target.value)}
              onBlur={() => handleFieldBlur('nome')}
              className={`w-full rounded-lg border px-4 py-3 font-body text-bonita-ink placeholder-bonita-gray-400 transition-colors focus:outline-none focus:ring-2 ${
                formState.errors.nome
                  ? 'border-bonita-red-700 focus:ring-bonita-red-700'
                  : 'border-bonita-green-200 focus:ring-bonita-green-700'
              }`}
              placeholder="Maria Souza"
              required
            />
            {formState.errors.nome && (
              <p className="mt-1 text-sm text-bonita-red-700">{formState.errors.nome}</p>
            )}
          </div>

          {/* WhatsApp */}
          <div>
            <label htmlFor="whatsapp" className="mb-2 block font-semibold text-bonita-ink">
              WhatsApp <span className="text-bonita-red-700">*</span>
            </label>
            <input
              id="whatsapp"
              type="tel"
              value={formState.whatsapp}
              onChange={(e) => handleFormChange('whatsapp', e.target.value)}
              onBlur={() => handleFieldBlur('whatsapp')}
              className={`w-full rounded-lg border px-4 py-3 font-body text-bonita-ink placeholder-bonita-gray-400 transition-colors focus:outline-none focus:ring-2 ${
                formState.errors.whatsapp
                  ? 'border-bonita-red-700 focus:ring-bonita-red-700'
                  : 'border-bonita-green-200 focus:ring-bonita-green-700'
              }`}
              placeholder="(71) 98612-5301"
              required
            />
            {formState.errors.whatsapp && (
              <p className="mt-1 text-sm text-bonita-red-700">{formState.errors.whatsapp}</p>
            )}
          </div>

          {/* Cidade */}
          <div>
            <label htmlFor="cidade" className="mb-2 block font-semibold text-bonita-ink">
              Cidade/bairro <span className="text-bonita-red-700">*</span>
            </label>
            <input
              id="cidade"
              type="text"
              value={formState.cidade}
              onChange={(e) => handleFormChange('cidade', e.target.value)}
              onBlur={() => handleFieldBlur('cidade')}
              className={`w-full rounded-lg border px-4 py-3 font-body text-bonita-ink placeholder-bonita-gray-400 transition-colors focus:outline-none focus:ring-2 ${
                formState.errors.cidade
                  ? 'border-bonita-red-700 focus:ring-bonita-red-700'
                  : 'border-bonita-green-200 focus:ring-bonita-green-700'
              }`}
              placeholder="Salvador - Pituba"
              required
            />
            {formState.errors.cidade && (
              <p className="mt-1 text-sm text-bonita-red-700">{formState.errors.cidade}</p>
            )}
          </div>

          {/* Tipo de cliente */}
          <div>
            <label htmlFor="tipoCliente" className="mb-2 block font-semibold text-bonita-ink">
              Tipo de cliente
            </label>
            <select
              id="tipoCliente"
              value={formState.tipoCliente}
              onChange={(e) => handleFormChange('tipoCliente', e.target.value)}
              className="w-full rounded-lg border border-bonita-green-200 bg-bonita-white px-4 py-3 font-body text-bonita-ink transition-colors focus:outline-none focus:ring-2 focus:ring-bonita-green-700"
            >
              <option value="">Selecione...</option>
              {CUSTOMER_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* E-mail */}
          <div>
            <label htmlFor="email" className="mb-2 block font-semibold text-bonita-ink">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              value={formState.email}
              onChange={(e) => handleFormChange('email', e.target.value)}
              onBlur={() => handleFieldBlur('email')}
              className={`w-full rounded-lg border px-4 py-3 font-body text-bonita-ink placeholder-bonita-gray-400 transition-colors focus:outline-none focus:ring-2 ${
                formState.errors.email
                  ? 'border-bonita-red-700 focus:ring-bonita-red-700'
                  : 'border-bonita-green-200 focus:ring-bonita-green-700'
              }`}
              placeholder="maria@exemplo.com.br"
            />
            {formState.errors.email && (
              <p className="mt-1 text-sm text-bonita-red-700">{formState.errors.email}</p>
            )}
            {formState.copiaParaMim && formState.email && !formState.errors.email && (
              <p className="mt-1 text-xs text-bonita-green-700">
                ✓ Receberá uma cópia da cotação por e-mail
              </p>
            )}
          </div>

          {/* Cópia para mim */}
          <div className="flex items-center gap-3">
            <input
              id="copiaParaMim"
              type="checkbox"
              checked={formState.copiaParaMim}
              onChange={(e) => handleFormChange('copiaParaMim', e.target.checked)}
              className="h-5 w-5 rounded border-bonita-green-200 text-bonita-green-700 focus:ring-2 focus:ring-bonita-green-700"
            />
            <label htmlFor="copiaParaMim" className="font-body text-bonita-ink">
              Enviar cópia da cotação para meu e-mail
            </label>
          </div>

          {/* Observações */}
          <div>
            <label htmlFor="observacoes" className="mb-2 block font-semibold text-bonita-ink">
              Observações (opcional)
            </label>
            <textarea
              id="observacoes"
              value={formState.observacoes}
              onChange={(e) => handleFormChange('observacoes', e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-bonita-green-200 px-4 py-3 font-body text-bonita-ink placeholder-bonita-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-bonita-green-700"
              placeholder="Ex: entrega na sexta-feira, horário preferido..."
            />
          </div>

          {/* Honeypot */}
          <input
            id="website"
            type="text"
            value={formState.website}
            onChange={(e) => handleFormChange('website', e.target.value)}
            className="sr-only"
            tabIndex={-1}
            autoComplete="off"
          />

          {/* Consentimento */}
          <div
            className={`rounded-lg border px-4 py-4 ${
              formState.errors.consentimento
                ? 'border-bonita-red-200 bg-bonita-red-50'
                : 'border-bonita-green-200 bg-bonita-green-50'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                id="consentimento"
                type="checkbox"
                checked={formState.consentimento}
                onChange={(e) => handleFormChange('consentimento', e.target.checked)}
                className="mt-1 h-5 w-5 rounded border-bonita-green-200 text-bonita-green-700 focus:ring-2 focus:ring-bonita-green-700"
                required
              />
              <label htmlFor="consentimento" className="font-body text-sm text-bonita-ink">
                Autorizo a Bonita Alimentos a entrar em contato comigo pelo WhatsApp ou e-mail para
                enviar a cotação.
                <span className="text-bonita-red-700"> *</span>
              </label>
            </div>
            {formState.errors.consentimento && (
              <p className="mt-2 text-sm text-bonita-red-700">{formState.errors.consentimento}</p>
            )}
          </div>

          {/* Erro geral */}
          {submissionError && (
            <div className="rounded-lg border border-bonita-red-200 bg-bonita-red-50 p-4">
              <p className="text-sm text-bonita-red-700">{submissionError}</p>
            </div>
          )}

          {/* Botão enviar */}
          <button
            type="submit"
            disabled={submissionState === 'submitting'}
            className="min-h-tap w-full rounded-pill bg-bonita-green-700 px-6 py-3 font-semibold text-bonita-white transition-colors disabled:opacity-50 hover:bg-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2"
          >
            {submissionState === 'submitting' ? 'Enviando...' : 'Solicitar orçamento'}
          </button>
        </form>
      </div>
    </main>
  );
}
