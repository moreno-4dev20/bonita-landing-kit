'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  RotateCcw,
} from 'lucide-react';
import { getProductDisplayName, getVisibleBrandLabel } from '@/lib/catalog';
import type { QuoteOrderItem } from '@/features/quote/messages';
import { useQuoteStoreSelector, useQuoteUI } from '@/features/quote/QuoteProvider';
import { CUSTOMER_TYPES } from '@/features/quote/schema';
import {
  INITIAL_QUOTE_FORM_VALUES,
  openWhatsAppWindow,
  prepareQuoteSubmission,
  resolveOrderItems,
  submitQuoteToApi,
  validateSingleQuoteField,
  type PreparedQuoteSubmission,
  type QuoteFieldErrors,
  type QuoteFieldName,
  type QuoteFormValues,
} from '@/features/quote/submit';

type EmailDeliveryStatus = 'pending' | 'sent' | 'failed';

interface SubmissionResultState {
  readonly submission: PreparedQuoteSubmission;
  readonly submittedItems: readonly QuoteOrderItem[];
  readonly whatsappOpened: boolean;
  readonly emailStatus: EmailDeliveryStatus;
  readonly resolvedRef: string;
}

const FIELD_ORDER: readonly QuoteFieldName[] = [
  'nome',
  'whatsapp',
  'cidade',
  'tipoCliente',
  'email',
  'copiaParaMim',
  'observacoes',
  'consentimento',
];

function focusFirstInvalidField(errors: QuoteFieldErrors): void {
  for (const field of FIELD_ORDER) {
    if (errors[field]) {
      document.getElementById(field)?.focus();
      return;
    }
  }
}

export function QuoteCheckoutForm(): JSX.Element {
  const { products, categories, clearQuoteWithUndo, undoClearQuote, openDrawer } = useQuoteUI();
  const items = useQuoteStoreSelector((state) => state.items);
  const lastClearedItems = useQuoteStoreSelector((state) => state.lastClearedItems);

  const [formValues, setFormValues] = useState<QuoteFormValues>(INITIAL_QUOTE_FORM_VALUES);
  const [errors, setErrors] = useState<QuoteFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResultState | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const submissionLockRef = useRef(false);
  const confirmationHeadingRef = useRef<HTMLHeadingElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentOrderItems = useMemo(() => resolveOrderItems(items, products), [items, products]);

  const totalUnits = useMemo(
    () => currentOrderItems.reduce((sum, item) => sum + item.qtd, 0),
    [currentOrderItems]
  );

  const hasSubmissionResult = submissionResult !== null;

  useEffect(() => {
    if (hasSubmissionResult) {
      confirmationHeadingRef.current?.focus();
    }
  }, [hasSubmissionResult]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleFieldChange = useCallback(
    <K extends keyof QuoteFormValues>(field: K, value: QuoteFormValues[K]) => {
      setFormValues((prev) => {
        const next = { ...prev, [field]: value };
        if (field === 'email' && typeof value === 'string' && value.trim().length === 0) {
          next.copiaParaMim = false;
        }
        return next;
      });
      if (field !== 'website') {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    []
  );

  const handleFieldBlur = useCallback(
    (field: QuoteFieldName) => {
      const fieldError = validateSingleQuoteField(field, formValues);
      setErrors((prev) => ({ ...prev, [field]: fieldError }));
    },
    [formValues]
  );

  const handleCopyMessage = useCallback(async (text: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessage(true);
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedMessage(false);
      }, 4000);
    } catch {
      setCopiedMessage(false);
    }
  }, []);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (submissionLockRef.current) {
        return;
      }

      const preparation = prepareQuoteSubmission(formValues, items, products, categories, {
        originUrl: typeof window !== 'undefined' ? window.location.href : undefined,
      });

      if (!preparation.ok) {
        setErrors(preparation.errors);
        focusFirstInvalidField(preparation.errors);
        return;
      }

      submissionLockRef.current = true;
      setIsSubmitting(true);

      const { submission } = preparation;
      const submittedItems = resolveOrderItems(items, products);

      // 1. Dispara o envio de e-mail com keepalive sem aguardar antes de abrir o WhatsApp
      const apiPromise = submitQuoteToApi(submission.apiPayload);

      // 2. Abre o WhatsApp na mesma execução síncrona do clique
      const whatsappOpened = openWhatsAppWindow(submission.whatsappUrl);

      // 3. Limpa a lista com opção de desfazer e exibe a confirmação
      clearQuoteWithUndo();
      setSubmissionResult({
        submission,
        submittedItems,
        whatsappOpened,
        emailStatus: 'pending',
        resolvedRef: submission.ref,
      });
      setIsSubmitting(false);

      try {
        const apiResult = await apiPromise;
        setSubmissionResult((prev) => {
          if (!prev) {
            return prev;
          }
          return {
            ...prev,
            emailStatus: apiResult.ok ? 'sent' : 'failed',
            resolvedRef: apiResult.ok && apiResult.ref ? apiResult.ref : prev.resolvedRef,
          };
        });
      } finally {
        submissionLockRef.current = false;
      }
    },
    [formValues, items, products, categories, clearQuoteWithUndo]
  );

  if (submissionResult) {
    const { submission, submittedItems, whatsappOpened, emailStatus, resolvedRef } =
      submissionResult;
    const canUndoClear = Boolean(lastClearedItems && lastClearedItems.length > 0);

    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-card border border-bonita-green-300 bg-bonita-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-bonita-green-100 text-bonita-green-700">
            <CheckCircle2 aria-hidden="true" className="h-7 w-7" />
          </div>

          <h1
            ref={confirmationHeadingRef}
            tabIndex={-1}
            className="mb-2 font-heading text-3xl font-bold text-bonita-green-900 focus:outline-none"
          >
            Pedido de orçamento pronto
          </h1>

          <p className="mb-4 text-base text-bonita-ink">
            {whatsappOpened
              ? 'O WhatsApp foi aberto com a sua lista pronta para envio.'
              : 'Seu navegador bloqueou a abertura automática do WhatsApp. Use o botão abaixo para abrir agora.'}
          </p>

          <div className="mb-6 rounded-card bg-bonita-green-100 p-4">
            <p className="text-sm font-semibold text-bonita-green-900">
              Referência do pedido:{' '}
              <span className="font-mono text-base font-bold">{resolvedRef}</span>
            </p>
          </div>

          {!whatsappOpened && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-card border border-bonita-red-700 bg-bonita-cream-100 p-4"
            >
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 h-5 w-5 shrink-0 text-bonita-red-700"
              />
              <p className="text-sm font-medium text-bonita-ink">
                Pop-up bloqueado pelo navegador. Clique em <strong>Abrir WhatsApp de novo</strong>{' '}
                para enviar sua mensagem diretamente.
              </p>
            </div>
          )}

          <div aria-live="polite" className="mb-6">
            {emailStatus === 'pending' && (
              <p className="rounded-card bg-bonita-cream-100 p-4 text-sm text-bonita-gray-700">
                Enviando registro por e-mail para a Bonita Alimentos...
              </p>
            )}

            {emailStatus === 'sent' && (
              <p className="rounded-card bg-bonita-green-100 p-4 text-sm font-medium text-bonita-green-900">
                E-mail de registro enviado para a Bonita Alimentos.
                {submission.copiaParaMim ? ' Uma cópia também foi enviada para o seu e-mail.' : ''}
              </p>
            )}

            {emailStatus === 'failed' && (
              <div
                role="status"
                className="space-y-3 rounded-card border border-bonita-red-700 bg-bonita-cream-100 p-4"
              >
                <p className="text-sm font-medium text-bonita-ink">
                  {whatsappOpened
                    ? 'O WhatsApp foi aberto. Não conseguimos enviar o e-mail; se precisar, use este link:'
                    : 'Não conseguimos enviar o e-mail automaticamente; se precisar, use este link:'}
                </p>
                <a
                  href={submission.mailtoUrl}
                  className="inline-flex min-h-tap items-center gap-2 rounded-pill border border-bonita-green-700 bg-bonita-white px-5 py-2.5 text-sm font-semibold text-bonita-green-900 transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                >
                  <Mail aria-hidden="true" className="h-4 w-4" />
                  Enviar por e-mail
                </a>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={submission.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-tap items-center justify-center gap-2 rounded-pill bg-bonita-green-700 px-6 py-3 text-base font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 hover:text-bonita-white hover:no-underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2"
            >
              <MessageCircle aria-hidden="true" className="h-5 w-5" />
              Abrir WhatsApp de novo
              <ExternalLink aria-hidden="true" className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => void handleCopyMessage(submission.whatsappText)}
              className="inline-flex min-h-tap items-center justify-center gap-2 rounded-pill border border-bonita-green-700 bg-bonita-white px-6 py-3 text-base font-semibold text-bonita-green-900 transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
            >
              {copiedMessage ? (
                <>
                  <Check aria-hidden="true" className="h-5 w-5 text-bonita-green-700" />
                  Mensagem copiada
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" className="h-5 w-5" />
                  Copiar mensagem
                </>
              )}
            </button>

            <Link
              href="/catalogo"
              className="inline-flex min-h-tap items-center justify-center rounded-pill px-5 py-3 text-base font-semibold text-bonita-green-700 underline hover:text-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
            >
              Voltar ao catálogo
            </Link>
          </div>

          {canUndoClear && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-card bg-bonita-cream-100 px-4 py-3">
              <p className="text-sm text-bonita-ink">Sua lista foi limpa após o envio.</p>
              <button
                type="button"
                onClick={undoClearQuote}
                className="inline-flex min-h-tap items-center gap-1.5 rounded-pill bg-bonita-white px-4 py-2 text-sm font-semibold text-bonita-green-900 ring-1 ring-bonita-green-700 transition-colors hover:bg-bonita-green-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
              >
                <RotateCcw aria-hidden="true" className="h-4 w-4" />
                Desfazer limpeza da lista
              </button>
            </div>
          )}
        </div>

        <section
          aria-label="Resumo do pedido enviado"
          className="rounded-card border border-bonita-green-100 bg-bonita-white p-6"
        >
          <h2 className="mb-4 font-heading text-xl font-bold text-bonita-green-900">
            Resumo dos itens ({submission.itemCount}{' '}
            {submission.itemCount === 1 ? 'produto' : 'produtos'} · {submission.totalUnits}{' '}
            {submission.totalUnits === 1 ? 'unidade' : 'unidades'})
          </h2>
          <ul className="divide-y divide-bonita-green-100 text-sm">
            {submittedItems.map(({ product, qtd }) => {
              const brandLabel = getVisibleBrandLabel(product.marca);
              return (
                <li key={product.id} className="flex items-center justify-between gap-4 py-2.5">
                  <div>
                    <p className="font-semibold text-bonita-ink">
                      {getProductDisplayName(product)}
                    </p>
                    <p className="text-xs text-bonita-gray-700">
                      {product.quantidade_texto ?? ''}
                      {product.quantidade_texto && brandLabel ? ' · ' : ''}
                      {brandLabel ?? ''}
                    </p>
                  </div>
                  <span className="font-bold text-bonita-green-900">{qtd}×</span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    );
  }

  if (currentOrderItems.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-card bg-bonita-white p-8 text-center shadow-sm ring-1 ring-bonita-green-100">
        <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-full bg-bonita-green-100 text-bonita-green-700">
          <MessageCircle aria-hidden="true" className="h-7 w-7" />
        </div>
        <h1 className="mb-3 font-heading text-2xl font-bold text-bonita-green-900">
          Sua lista está vazia
        </h1>
        <p className="mb-6 text-base text-bonita-gray-700">
          Adicione produtos no catálogo para montar seu pedido de orçamento.
        </p>
        <Link
          href="/catalogo"
          className="inline-flex min-h-tap items-center justify-center rounded-pill bg-bonita-green-700 px-6 py-3 text-base font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 hover:text-bonita-white hover:no-underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
        >
          Ver catálogo
        </Link>
      </div>
    );
  }

  const hasEmail = formValues.email.trim().length > 0;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <Link
          href="/catalogo"
          className="inline-flex min-h-tap items-center gap-2 text-sm font-semibold text-bonita-green-700 hover:text-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Voltar ao catálogo
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-5 lg:items-start">
        <div className="rounded-card bg-bonita-white p-6 shadow-sm ring-1 ring-bonita-green-100 sm:p-8 lg:col-span-3">
          <h1 className="mb-2 font-heading text-3xl font-bold text-bonita-green-900">
            Finalizar orçamento
          </h1>
          <p className="mb-2 text-base text-bonita-gray-700">
            Preencha seus dados para enviar a lista pelo WhatsApp e por e-mail.
          </p>
          <p className="mb-6 text-xs text-bonita-gray-700">
            Campos marcados com <span className="font-bold text-bonita-red-700">*</span> são
            obrigatórios.
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label htmlFor="nome" className="mb-1.5 block text-sm font-semibold text-bonita-ink">
                Nome <span className="text-bonita-red-700">*</span>{' '}
                <span className="sr-only">(obrigatório)</span>
              </label>
              <input
                id="nome"
                name="nome"
                type="text"
                autoComplete="name"
                value={formValues.nome}
                onChange={(event) => handleFieldChange('nome', event.target.value)}
                onBlur={() => handleFieldBlur('nome')}
                aria-invalid={Boolean(errors.nome)}
                aria-describedby={errors.nome ? 'nome-error' : undefined}
                placeholder="Maria Souza"
                required
                className={`min-h-tap w-full rounded-lg border bg-bonita-white px-4 py-2.5 text-base text-bonita-ink placeholder:text-bonita-gray-500 focus-visible:outline-none focus-visible:ring-[3px] ${
                  errors.nome
                    ? 'border-bonita-red-700 focus-visible:ring-bonita-red-700'
                    : 'border-bonita-gray-500 focus-visible:ring-bonita-green-900'
                }`}
              />
              {errors.nome && (
                <p id="nome-error" className="mt-1.5 text-sm font-medium text-bonita-red-700">
                  {errors.nome}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="whatsapp"
                className="mb-1.5 block text-sm font-semibold text-bonita-ink"
              >
                WhatsApp <span className="text-bonita-red-700">*</span>{' '}
                <span className="sr-only">(obrigatório)</span>
              </label>
              <input
                id="whatsapp"
                name="whatsapp"
                type="tel"
                autoComplete="tel"
                value={formValues.whatsapp}
                onChange={(event) => handleFieldChange('whatsapp', event.target.value)}
                onBlur={() => handleFieldBlur('whatsapp')}
                aria-invalid={Boolean(errors.whatsapp)}
                aria-describedby={errors.whatsapp ? 'whatsapp-error' : 'whatsapp-hint'}
                placeholder="(71) 98612-5301"
                required
                className={`min-h-tap w-full rounded-lg border bg-bonita-white px-4 py-2.5 text-base text-bonita-ink placeholder:text-bonita-gray-500 focus-visible:outline-none focus-visible:ring-[3px] ${
                  errors.whatsapp
                    ? 'border-bonita-red-700 focus-visible:ring-bonita-red-700'
                    : 'border-bonita-gray-500 focus-visible:ring-bonita-green-900'
                }`}
              />
              <p id="whatsapp-hint" className="mt-1 text-xs text-bonita-gray-700">
                Informe o DDD e o número (10 ou 11 dígitos).
              </p>
              {errors.whatsapp && (
                <p id="whatsapp-error" className="mt-1.5 text-sm font-medium text-bonita-red-700">
                  {errors.whatsapp}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cidade"
                className="mb-1.5 block text-sm font-semibold text-bonita-ink"
              >
                Cidade / bairro <span className="text-bonita-red-700">*</span>{' '}
                <span className="sr-only">(obrigatório)</span>
              </label>
              <input
                id="cidade"
                name="cidade"
                type="text"
                autoComplete="address-level2"
                value={formValues.cidade}
                onChange={(event) => handleFieldChange('cidade', event.target.value)}
                onBlur={() => handleFieldBlur('cidade')}
                aria-invalid={Boolean(errors.cidade)}
                aria-describedby={errors.cidade ? 'cidade-error' : undefined}
                placeholder="Salvador - Pituba"
                required
                className={`min-h-tap w-full rounded-lg border bg-bonita-white px-4 py-2.5 text-base text-bonita-ink placeholder:text-bonita-gray-500 focus-visible:outline-none focus-visible:ring-[3px] ${
                  errors.cidade
                    ? 'border-bonita-red-700 focus-visible:ring-bonita-red-700'
                    : 'border-bonita-gray-500 focus-visible:ring-bonita-green-900'
                }`}
              />
              {errors.cidade && (
                <p id="cidade-error" className="mt-1.5 text-sm font-medium text-bonita-red-700">
                  {errors.cidade}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="tipoCliente"
                className="mb-1.5 block text-sm font-semibold text-bonita-ink"
              >
                Tipo de cliente (opcional)
              </label>
              <select
                id="tipoCliente"
                name="tipoCliente"
                value={formValues.tipoCliente}
                onChange={(event) =>
                  handleFieldChange(
                    'tipoCliente',
                    event.target.value as QuoteFormValues['tipoCliente']
                  )
                }
                className="min-h-tap w-full rounded-lg border border-bonita-gray-500 bg-bonita-white px-4 py-2.5 text-base text-bonita-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
              >
                <option value="">Selecione...</option>
                {CUSTOMER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-bonita-ink">
                E-mail (opcional)
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formValues.email}
                onChange={(event) => handleFieldChange('email', event.target.value)}
                onBlur={() => handleFieldBlur('email')}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
                placeholder="maria@exemplo.com.br"
                className={`min-h-tap w-full rounded-lg border bg-bonita-white px-4 py-2.5 text-base text-bonita-ink placeholder:text-bonita-gray-500 focus-visible:outline-none focus-visible:ring-[3px] ${
                  errors.email
                    ? 'border-bonita-red-700 focus-visible:ring-bonita-red-700'
                    : 'border-bonita-gray-500 focus-visible:ring-bonita-green-900'
                }`}
              />
              {errors.email && (
                <p id="email-error" className="mt-1.5 text-sm font-medium text-bonita-red-700">
                  {errors.email}
                </p>
              )}
            </div>

            {hasEmail && (
              <div className="flex items-center gap-3">
                <input
                  id="copiaParaMim"
                  name="copiaParaMim"
                  type="checkbox"
                  checked={formValues.copiaParaMim}
                  onChange={(event) => handleFieldChange('copiaParaMim', event.target.checked)}
                  className="h-5 w-5 rounded border-bonita-gray-500 text-bonita-green-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                />
                <label htmlFor="copiaParaMim" className="text-sm font-medium text-bonita-ink">
                  Quero uma cópia deste orçamento no meu e-mail
                </label>
              </div>
            )}

            <div>
              <label
                htmlFor="observacoes"
                className="mb-1.5 block text-sm font-semibold text-bonita-ink"
              >
                Observações (opcional)
              </label>
              <textarea
                id="observacoes"
                name="observacoes"
                rows={3}
                maxLength={500}
                value={formValues.observacoes}
                onChange={(event) => handleFieldChange('observacoes', event.target.value)}
                onBlur={() => handleFieldBlur('observacoes')}
                aria-invalid={Boolean(errors.observacoes)}
                aria-describedby={errors.observacoes ? 'observacoes-error' : undefined}
                placeholder="Ex.: entrega na sexta, se possível."
                className={`w-full rounded-lg border bg-bonita-white px-4 py-2.5 text-base text-bonita-ink placeholder:text-bonita-gray-500 focus-visible:outline-none focus-visible:ring-[3px] ${
                  errors.observacoes
                    ? 'border-bonita-red-700 focus-visible:ring-bonita-red-700'
                    : 'border-bonita-gray-500 focus-visible:ring-bonita-green-900'
                }`}
              />
              {errors.observacoes && (
                <p
                  id="observacoes-error"
                  className="mt-1.5 text-sm font-medium text-bonita-red-700"
                >
                  {errors.observacoes}
                </p>
              )}
            </div>

            {/* Campo-isca (honeypot) invisível para leitores de tela e teclado */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="website">Não preencha este campo</label>
              <input
                id="website"
                name="website"
                type="text"
                value={formValues.website}
                onChange={(event) => handleFieldChange('website', event.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div
              className={`rounded-card border p-4 ${
                errors.consentimento
                  ? 'border-bonita-red-700 bg-bonita-cream-100'
                  : 'border-bonita-green-300 bg-bonita-green-100'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  id="consentimento"
                  name="consentimento"
                  type="checkbox"
                  checked={formValues.consentimento}
                  onChange={(event) => handleFieldChange('consentimento', event.target.checked)}
                  aria-invalid={Boolean(errors.consentimento)}
                  aria-describedby={errors.consentimento ? 'consentimento-error' : undefined}
                  required
                  className="mt-0.5 h-5 w-5 shrink-0 rounded border-bonita-gray-500 text-bonita-green-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
                />
                <label htmlFor="consentimento" className="text-sm leading-relaxed text-bonita-ink">
                  Concordo em enviar estes dados à Bonita Alimentos para receber o orçamento. Eles
                  serão usados apenas para isso.{' '}
                  <Link
                    href="/privacidade"
                    className="font-semibold text-bonita-green-900 underline hover:text-bonita-green-700"
                  >
                    Política de privacidade
                  </Link>
                  . <span className="text-bonita-red-700">*</span>{' '}
                  <span className="sr-only">(obrigatório)</span>
                </label>
              </div>
              {errors.consentimento && (
                <p
                  id="consentimento-error"
                  className="mt-2 text-sm font-medium text-bonita-red-700"
                >
                  {errors.consentimento}
                </p>
              )}
            </div>

            <p className="text-sm text-bonita-gray-700">
              Vamos abrir o WhatsApp com seu pedido pronto e também enviar por e-mail.
            </p>

            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-tap w-full rounded-pill bg-bonita-green-700 px-6 py-3 text-base font-semibold text-bonita-white transition-colors hover:bg-bonita-green-900 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900 focus-visible:ring-offset-2"
            >
              {isSubmitting ? 'Enviando orçamento...' : 'Enviar orçamento'}
            </button>
          </form>
        </div>

        <aside
          aria-label="Resumo da sua lista"
          className="rounded-card bg-bonita-white p-6 shadow-sm ring-1 ring-bonita-green-100 lg:col-span-2"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-bold text-bonita-green-900">Sua lista</h2>
            <button
              type="button"
              onClick={(event) => openDrawer(event.currentTarget)}
              className="inline-flex min-h-tap items-center rounded-pill px-3 py-1.5 text-sm font-semibold text-bonita-green-700 underline hover:text-bonita-green-900 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-bonita-green-900"
            >
              Editar lista
            </button>
          </div>

          <p className="mb-4 text-sm text-bonita-gray-700">
            {currentOrderItems.length} {currentOrderItems.length === 1 ? 'produto' : 'produtos'} ·{' '}
            {totalUnits} {totalUnits === 1 ? 'unidade' : 'unidades'}
          </p>

          <ul className="divide-y divide-bonita-green-100 text-sm">
            {currentOrderItems.map(({ product, qtd }) => {
              const brandLabel = getVisibleBrandLabel(product.marca);
              return (
                <li key={product.id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold text-bonita-ink">
                      {getProductDisplayName(product)}
                    </p>
                    <p className="text-xs text-bonita-gray-700">
                      {product.quantidade_texto ?? ''}
                      {product.quantidade_texto && brandLabel ? ' · ' : ''}
                      {brandLabel ?? ''}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-bonita-green-900">{qtd}×</span>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
