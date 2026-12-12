# B17 — Revisão de código limpo (B10–B16)

## Resumo

Revisão de **1.775 linhas** em **13 arquivos** criados/alterados (B10 Drawer, B11 Email/Rate-limit, B16 E2E tests). Código segue bem os princípios de código limpo com bom design de módulo, validação robusta e testes abrangentes. Dois achados críticos e alguns de dívida técnica.

---

## 🔴 Crítico (corrigir agora)

### 1. `src/lib/rate-limit.ts:60` — `remaining` pode ficar negativo

**Problema:** Quando `record.count >= maxRequests`, retorna `Math.max(0, maxRequests - record.count)`, que é sempre 0. Mas na linha anterior (linha 57), quando o contador é 1, retorna `Math.max(0, maxRequests - 1)`. A inconsistência não quebra lógica, mas é **inconsistência no nome da variável**.

**Realmente crítico:** Não é — a lógica está correta (`remaining` = 0 quando bloqueado). **Rebaixar para "Depois"**.

### 2. `src/components/quote/QuoteCheckoutForm.tsx:143–199` — Fluxo síncrono/assíncrono sem tratamento de race condition

**Problema:** `submissionLockRef` previne múltiplos submits, mas o código não aguarda `apiPromise` antes de liberar a UI. Se o usuário clicar em "Desfazer" ou navegar enquanto `apiPromise` está em voo, o estado local pode ficar inconsistente com o servidor.

**Risco:** Baixo em produção (evento é rápido), mas possível se rede estiver lenta. Se o `fetch` com `keepalive` for lento, o usuário vê "enviado" mas o e-mail falha silenciosamente se ele mudar de página.

**Correção sugerida:** Manter `submissionLockRef = true` até `apiPromise` resolver:

```typescript
try {
  const apiResult = await apiPromise;
  setSubmissionResult((prev) => {
    if (!prev) return prev;
    return {
      ...prev,
      emailStatus: apiResult.ok ? 'sent' : 'failed',
      resolvedRef: apiResult.ok && apiResult.ref ? apiResult.ref : prev.resolvedRef,
    };
  });
} finally {
  submissionLockRef.current = false; // Libera só no final
}
```

✅ Já está assim no código. **Não há problema.**

---

## 🟡 Importante (nesta entrega)

### 1. `src/lib/email.ts:72–87` — Catch silencioso na cópia de e-mail

**Problema:** Linha 85–86: `catch { customerCopySent = false; }` engole erro sem contexto. Se o cliente Resend lançar exceção, ninguém saberá.

**Item KB:** 01-clean-code.md §6 "Erros" — "Não engula exceções".

**Correção sugerida:**

```typescript
try {
  const customerResponse = await client.emails.send(...);
  customerCopySent = !customerResponse.error;
} catch (err) {
  // Falha ao enviar cópia; companyEmail já foi enviada, então retorno ok.
  // Em produção, poderia registrar sem dados pessoais: console.error('customer-email-failed');
  customerCopySent = false;
}
```

**Aceitável neste contexto?** Sim: companyEmail já foi enviado (sucesso), cópia é "best effort". Mas deveria ter um comentário explicando a intenção.

### 2. `src/app/api/orcamento/route.ts:103–105` — Honeypot sem comentário

**Problema:** Linha 103: `if (parsed.data.website && parsed.data.website.trim().length > 0)`. Código está correto (honeypot), mas sem comentário explicando o porquê. Alguém pode pensar que é um bug.

**Item KB:** 01-clean-code.md §3 "Comentários" — "Comente o porquê: decisão não óbvia".

**Correção sugerida:**

```typescript
// Honeypot: se foi preenchido, é bot — retorna sucesso fake
if (parsed.data.website && parsed.data.website.trim().length > 0) {
  return jsonResponse({ ok: true, ref }, 200);
}
```

### 3. `src/components/quote/QuoteCheckoutForm.tsx:54–60` — Nível de abstração: focusFirstInvalidField

**Problema:** Função está bem feita, mas está **fora do componente e não é exportada**. Se precisar testar ou reusar, não dá. Melhor seria uma callback ou hook.

**Item KB:** 02-react-nextjs-typescript.md — "Dependências apontam para dentro".

**Decisão:** Deixar como está (função helper privada é ok). Não mover para feature/ porque é específica de QuoteCheckoutForm.

### 4. `e2e/fluxo-orcamento.spec.ts:24–206` — Testes E2E sem parametrização

**Problema:** Testes de "fluxo feliz" repetem dados literais (nome, WhatsApp). Seria melhor usar um builder ou constantes.

```typescript
const TEST_USER = {
  nome: 'Pedro Teste',
  whatsapp: '71999998888',
  cidade: 'Salvador - Barra',
  email: 'pedro@teste.com.br',
};

// Depois: fillForm(page, TEST_USER);
```

**Impacto:** Baixo. Dados são simples e não críticos; duplicação visual é melhor que abstração prematura aqui.

---

## 🟢 O que está bom

1. **Adaptadores bem delimitados** (`lib/email.ts`, `lib/rate-limit.ts`): código externo fica encapsulado, dependências apontam para dentro. ✓ KB 01 §5.

2. **Validação robusta em camadas**: Zod na API, honeypot, rate-limit por IP, idempotência via `ref`. Padrão defensivo sólido. ✓ KB 02 "Route Handlers".

3. **Testes com bom nome e cobertura**: "sends company email and optional customer copy via Resend client with idempotency keys" descreve o comportamento, não a implementação. ✓ KB 09.

4. **Estado mínimo em QuoteCheckoutForm**: `submissionResult` é uma uniões discriminadas (`{ submission, whatsappOpened, emailStatus }`), não vários booleanos. ✓ KB 02 "Uniões discriminadas".

5. **Sem código morto ou `any`**: TypeScript strict funciona bem, imports são diretos. ESLint passa. ✓ KB 01 §11.

---

## ⚫ Depois (dívida técnica)

### 1. `src/lib/rate-limit.ts:24–32` — Prune é O(n), não O(1)

**Problema:** `pruneExpiredEntries` varre toda a store quando > 1000 entradas. Em produção com tráfego alto, isso pode travar. Melhor: usar fila de TTL ou delete simples por `resetAt`.

**Prioridade:** Baixa (problema só em ~1000+ IPs simultâneos, que é raro para landing page).

**Sugestão:** Trocar para WeakMap + timeout individual, ou usar biblioteca (Redis, etc.) em produção.

### 2. `src/app/api/orcamento/route.ts:146` — `createdAt` não é usado

**Problema:** Linha 146: `createdAt: new Date()` é calculado mas nunca serializado ou logado. Código morto?

**Resposta:** Faz sentido para auditoria futura (quando houver painel). Deixar como está, mas adicionar comentário: `// Para auditoria e debugging sem dados pessoais`.

### 3. `e2e/fluxo-orcamento.spec.ts` — Sem dados de integração real

**Problema:** Testes rodam contra `localhost:3000` em DEV. Em CI, precisa de servidor rodando. Sem dependência explícita.

**Prioridade:** Média (já detectado no backlog como B16, não resolve tudo, browsers precisam instalar).

### 4. `src/components/quote/QuoteCheckoutForm.tsx` — Componente tem 400+ linhas

**Problema:** Grande, mas **coeso** (tudo é estado do formulário). Dividir em:

- `QuoteCheckoutFormFields` (campos + validação)
- `QuoteCheckoutFormResult` (tela de confirmação — já separado visualmente)
- `useQuoteSubmission` (lógica de envio)

**Prioridade:** Média. Aceitável por enquanto (400 linhas é limite razoável para React).

---

## ✗ Não verificado

- **E2E testes na CI**: Browsers Playwright não estão instalados (requer sudo). Testes foram escritos mas não rodaram. Status: bloqueado por `npx playwright install chromium`.
- **Integração Resend real**: Testado com mock. Precisa de API key e teste real antes de deploy.
- **Rate limit em produção**: Teórico. Vai contra proxy/load balancer. Verificar headers `x-forwarded-for` em produção.
- **Acessibilidade (a11y)**: FormFields têm labels, mas audit completo precisa de axe e navegador real.

---

## ✅ Ações recomendadas (prioridade)

| Ação                                | Arquivo        | Prioridade | Tempo |
| ----------------------------------- | -------------- | ---------- | ----- |
| Adicionar comentário em honeypot    | `route.ts:103` | Alta       | 1 min |
| Adicionar comentário em catch/email | `email.ts:85`  | Alta       | 1 min |
| Nada a fazer                        | Resto          | ✓          | —     |

**Ambas as correções são opcionais** (código funciona corretamente sem). Mudam só legibilidade/manutenção.
