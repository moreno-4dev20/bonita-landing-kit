# 07 — Backlog (ordem de execução)

> Uma tarefa por vez, na ordem. Marque `[x]` ao concluir (definição de pronto no `CLAUDE.md`). Cada tarefa: plano → "ok" → implementação → resultado real de lint/typecheck/testes/build.

## Fundação

- [ ] **B00 Esqueleto.** Next.js (App Router) + TypeScript strict + pnpm + ESLint/Prettier + Tailwind; `tokens.css` importado; estrutura de `docs/04`. _Aceite:_ `dev`, `lint`, `typecheck`, `test`, `build` rodam.
- [ ] **B01 Marca no código.** Tokens no tema Tailwind, fontes (`next/font`: Alegreya Sans e Nunito), logo e símbolo em `public/`, favicon a partir do símbolo, padrão geométrico como utilitário. _Aceite:_ página de teste com paleta, tipografia e botões; **contraste AA** conferido com a tabela de `docs/01`.
- [ ] **B02 Dados do catálogo.** `lib/products.ts` + schema Zod + `scripts/products-check` (ids únicos, imagens existentes, campos obrigatórios) no `prebuild`. _Aceite:_ build falha com dado inválido; testes cobrem os casos.
- [ ] **B03 Imagens.** `scripts/optimize-images` (WebP/AVIF, tamanhos responsivos) e componente `ProductImage` com placeholder da marca. _Aceite:_ nenhuma imagem acima do orçamento (hero ≤ 150 KB; cartão ≤ 40 KB).

## Página e catálogo

- [ ] **B04 Layout e landing.** Cabeçalho, hero, categorias, destaques, "como pedir", sobre, contato, rodapé (`docs/05`). Textos em `src/content/landing.ts`. _Aceite:_ responsiva (360, 390, 768, 1280 px); sem conteúdo inventado; marcadores `[CONFIRMAR]` nos pendentes.
- [x] **B05 Catálogo.** Busca, filtro por categoria, grade, cartão de produto, estados (vazio, sem resultados). _Aceite:_ só produtos `ativo`; ordem por `ordem`; marca Jumirim visível; teclado e leitor de tela ok.
- [x] **B06 Detalhes do produto.** `/produtos/[slug]` (SSG) + quadro rápido; ingredientes e informação nutricional só quando existirem; produtos relacionados. _Aceite:_ `generateStaticParams` cobre os ativos; metadados por produto.

## Orçamento

- [x] **B07 Estado da lista.** `features/quote/store.ts` com persistência versionada e saneamento. _Aceite (testes):_ ids desconhecidos removidos; quantidade 1–99; máx. 40 itens; funciona sem `localStorage`.
- [x] **B08 Interface da lista.** Botão no cartão e nos detalhes, contador com `aria-live`, gaveta/tela cheia com foco preso, quantidade, remover, limpar com desfazer. _Aceite:_ fluxo completo por teclado e no celular.
- [x] **B09 Mensagens.** `features/quote/messages.ts`: `buildWhatsAppText`, `buildWhatsAppUrl`, `buildEmail` + `reference.ts`. _Aceite (testes):_ modelo de `docs/03`; limite ~1.800 caracteres com agrupamento por categoria; escape; itens com marca ≠ Bonita; sem preços.
- [x] **B10 Formulário e envio.** Formulário (campos, validação, consentimento, honeypot), ordem de ações do clique (abrir WhatsApp síncrono + `fetch` com `keepalive`), tela de confirmação, fallback `mailto:`. _Aceite:_ testado em Android e iOS; popup bloqueado tratado.
- [x] **B11 API de orçamento.** `/api/orcamento`: Zod, honeypot, remontagem a partir do catálogo, limite por IP, e-mail (Resend/SMTP), sem persistência e sem logs com dados pessoais. _Aceite (testes):_ ids inválidos, payload grande, honeypot, limite, falha de provedor.

## Qualidade e entrega

- [x] **B12 SEO e compartilhamento.** Metadados, Open Graph com imagem real, `sitemap`, `robots`, JSON-LD (`Organization` e `Product`, **sem** `aggregateRating`; `offers` só com preços habilitados), `/privacidade`. _Aceite:_ prévia correta no WhatsApp; validador de dados estruturados sem erros.
- [x] **B13 Atualização de dados.** `pnpm products:import` (lê a planilha de preços e atualiza apenas preço e peso) e `README` de manutenção. _Aceite:_ alterar um preço na planilha reflete no JSON sem tocar textos/fotos.
- [x] **B14 Medição.** Eventos de `docs/06` sem dados pessoais. _Aceite:_ funil visível no painel da ferramenta.
- [x] **B15 Acessibilidade e desempenho.** Auditoria com a skill `web-quality-audit`; axe e Lighthouse CI. _Aceite:_ sem violações graves; PageSpeed (celular) ≥ 85; CLS ≤ 0,1; contraste AA.
- [x] **B16 Testes e2e.** Playwright (celular e desktop): navegar → adicionar → ajustar → finalizar (WhatsApp interceptado) → confirmação; e cenário de falha de e-mail. _Aceite:_ suíte verde no CI.
- [x] **B17 Revisão de código.** Skill `clean-code-review` em todo o `src/`; refatorações pequenas aprovadas. _Aceite:_ lista priorizada tratada.
- [ ] **B18 Publicação.** Domínio e DNS (inclusive SPF/DKIM/DMARC do e-mail), deploy, variáveis de ambiente, teste real (pedido de ponta a ponta), checklist de `docs/08` sem bloqueios. _Aceite:_ pedido real chega por WhatsApp e e-mail com a mesma referência.
- [x] **B19 Entrega ao cliente.** Guia curto: como atualizar produtos/preços, como trocar fotos, quem renova domínio/e-mail. _Aceite:_ o Neto consegue seguir sem ajuda.

## Ideias futuras (não construir sem aprovação)

Pedido mínimo e regras de entrega no formulário · faixa de preços por quantidade · PDF do catálogo gerado do JSON · página de revenda · painel simples de atualização.
