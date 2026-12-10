# Bonita Alimentos — instruções para o agente

> Lido a cada sessão. Mantenha curto. Detalhes em `docs/`. Base de conhecimento em `docs/kb/` (consulte as skills).

## Contexto

Landing page **com catálogo online** da **Bonita Alimentos** (Pimenta Bonita): amendoim crocante, conservas a vinagrete, petiscos e ovos. O visitante monta uma **lista de orçamento** e, em **Finalizar**, ela vira **mensagem de WhatsApp + e-mail** de pedido de orçamento. **Não há pagamento, login nem painel.**

- Cliente: Bonita Alimentos (contato comercial: Neto, WhatsApp (71) 98612-5301, Instagram @pimentabonita.oficial, CNPJ 37.946.003/0001-22).
- Desenvolvedor e dono do projeto: Pedro Moreno Niella.

## Leia antes de qualquer tarefa

1. `docs/00-visao-e-escopo.md` · 2. `docs/01-identidade-visual.md` · 3. `docs/02-catalogo-e-produtos.md` · 4. `docs/03-fluxo-orcamento.md` · 5. `docs/04-arquitetura.md` · 6. `docs/07-backlog.md` · 7. `docs/08-decisoes-pendentes.md`
   Dados: `data/products.json`. Marca: `assets/brand/tokens.css`.

## Regras de ouro

1. **Escopo fechado** (`docs/00`). Não adicione pagamento, contas de usuário, painel administrativo ou estoque. Sugestões vão para `docs/08`.
2. **Plano antes de código.** Para cada tarefa: leia os docs, proponha um plano curto, **espere o "ok"**, implemente em passos pequenos, um commit por passo (Conventional Commits).
3. **Não invente conteúdo.** Textos, números, certificações, alegações ("100% natural", "qualidade garantida"), alergênicos, preços e fotos só entram se estiverem nos arquivos do cliente ou aprovados. Dúvida = `docs/08` + marcar `[CONFIRMAR]`.
4. **Dados do catálogo em `data/products.json`** (fonte única). A planilha original é a referência de preços/pesos. Validar com Zod no build.
5. **Qualidade de código:** siga `docs/kb/01-clean-code.md` (use a skill `clean-code-review`). Funções pequenas, nomes claros, sem duplicação, sem comentários que expliquem código confuso (reescreva o código).
6. **Honestidade sobre o que não verificou.** Rode lint, typecheck, testes e build; mostre os resultados reais.

## Stack (decisão inicial — contestável via ADR em `docs/adr/`)

TypeScript (strict) · Next.js (App Router) · Tailwind · Zod · Zustand (ou Context) para o carrinho · Resend (e-mail, via rota de API) · Vitest · Playwright · pnpm. Detalhes em `docs/04`.

## Convenções

- **Código em inglês; interface e textos em português (pt-BR)**; textos fora dos componentes (`src/content/`).
- Dinheiro em **centavos**; formatação só na UI. Preços exibidos **apenas** se `NEXT_PUBLIC_SHOW_PRICES=true`.
- **Cliente nunca é fonte de verdade de nome/preço:** a rota de API recebe só `id` e `quantidade` e remonta tudo a partir de `products.json`.
- Mobile-first, acessibilidade WCAG 2.2 AA, alvo de toque ≥ 44 px.
- Cores/fontes apenas via **tokens** (`assets/brand/tokens.css`); não use hex solto nos componentes.
- Imagens locais com `next/image`, `alt` descritivo, proporção fixa; nada de hotlink.
- Sem cookies de rastreamento; medição sem dados pessoais. Formulário só coleta o necessário, com consentimento.

## Dependências

Poucas e justificadas. Antes de instalar, **confira a versão estável atual** na documentação oficial; use versão **publicada há mais de 14 dias**, com versão exata.

## Segurança (checklist)

Validação Zod em toda entrada; **honeypot** e limite de requisições na rota de orçamento; escapar HTML no e-mail; segredos só em variáveis de ambiente (`.env` fora do git); sem logs com dados pessoais; headers de segurança; ver `docs/kb/06-seguranca-web.md`.

## Definição de pronto

- [ ] Critérios de aceite da tarefa no `docs/07-backlog.md`
- [ ] Lint, typecheck, testes e build passando (resultado real mostrado)
- [ ] Sem conteúdo inventado; pendências registradas
- [ ] Acessibilidade e desempenho conferidos (`web-quality-audit`) quando mexer na UI
- [ ] Docs atualizados; checkbox marcado no backlog; resumo do que foi feito e do que ficou pendente

## Skills disponíveis (`.claude/skills/`)

`clean-code-review` · `web-quality-audit` · `landing-page-audit` · `catalog-data-check`
