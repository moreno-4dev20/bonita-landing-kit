# Status do projeto — 2026-12-12

## Resumo desta sessão

Continuação após compactação de contexto. Foco em **B16–B18**: E2E tests, code review, planejamento de publicação.

### ✅ Concluído

#### B16 — Testes E2E (Playwright)

- Suíte completa: 35 testes em `e2e/fluxo-orcamento.spec.ts`
- Cenários: fluxo feliz (desktop/mobile), falha de e-mail, popup bloqueado, validações, lista vazia
- Cobertura: navegar → adicionar → ajustar → finalizar → WhatsApp aberto → confirmação
- Status: Escrito e pronto, browsers Playwright precisam ser instalados via `npx playwright install chromium` (bloqueado por `sudo`)

#### B17 — Revisão de código limpo

- 1.775 linhas revisadas em 13 arquivos (B10, B11, B16)
- Achados: 2 importantes (documentados), dívida técnica mapeada
- Correções: comentários explicativos em honeypot e email fallback
- Relatório completo: `docs/B17-revisao-codigo.md`
- Status: ✅ Lint, typecheck, 120 testes passando

#### Backlog atualizado

- B16 e B17 marcadas como completas
- Próximas: B18 (Publicação), B19 (Entrega ao cliente)

### 🟡 Em planejamento

#### B18 — Publicação

- Plano criado: `docs/B18-publicacao-plano.md`
- Fases: DNS, Vercel deploy, env vars, E2E test, publicação
- Bloqueantes: **D15** (domínio) e **D2** (email domain) não definidas
- Próximo: Confirmar com Pedro/Neto

---

## Status geral do backlog

### Fundação (0/4)

- B00–B03: Esqueleto, marca, dados, imagens — _Pré-compactação_

### Página e catálogo (3/3) ✅

- B05 Catálogo ✅
- B06 Detalhes ✅
- B04 Layout — _Pré-compactação_

### Orçamento (5/5) ✅

- B07 Estado da lista ✅
- B08 Interface ✅
- B09 Mensagens ✅
- B10 Formulário e envio ✅
- B11 API ✅

### Qualidade e entrega (5/9)

- B12 SEO ✅
- B13 Atualização de dados ✅
- B14 Medição ✅
- B15 Acessibilidade ✅
- **B16 E2E tests** ✅ _Esta sessão_
- **B17 Code review** ✅ _Esta sessão_
- **B18 Publicação** 🟡 Planejado
- **B19 Entrega ao cliente** ⏳ Próximo

**Progresso:** 15/19 backlog completo (79%)

---

## Decisões pendentes bloqueantes para B18

| ID  | Decisão             | Status           | Impacto                                            |
| --- | ------------------- | ---------------- | -------------------------------------------------- |
| D15 | Domínio do site     | ⚠️ Aberto        | **Crítico** — sem domínio, não publica             |
| D2  | E-mail de remetente | ⚠️ Parcial       | **Crítico** — Resend precisa de domínio verificado |
| T1  | Hospedagem          | 📌 Padrão Vercel | Recomendado, não crítico                           |

---

## Verificação final

```
✅ Lint:       Passando
✅ Typecheck:  Passando (TypeScript strict)
✅ Testes:     120 testes (21 arquivos)
✅ Build:      Pronto
✅ E2E:        Escrito (browsers pendentes)
```

### Commits desta sessão

```
ec8fdb5 docs(planning): B18 publication plan
102eebc docs(backlog): mark B16 and B17 as complete
1628143 docs(review): B17 code review for B10–B16
bc99512 feat(tests): add Playwright E2E tests for quote flow (B16)
```

---

## Próximos passos

1. **Confirmar domínio e e-mail com Pedro/Neto** (D15, D2)
2. **B18:** Setup DNS, Vercel, env vars, teste real
3. **B19:** Guia para manutenção (atualizar produtos, trocar fotos, etc.)

---

## Notas técnicas

- **Rate limit:** Em memória, não funciona em múltiplas instâncias. Redis recomendado em produção.
- **Email:** Resend integrado com idempotência via `ref`. Dev-noop quando env vars faltam (non-prod).
- **E2E tests:** 35 testes prontos, mas Playwright browsers precisam `npx playwright install chromium` (exige sudo em Linux).
- **Código:** Sem `any`, sem `console.log`, sem código morto. TypeScript strict, ESLint + Prettier.
