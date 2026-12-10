# 04 — Arquitetura e stack

> Decisões **iniciais**; mudanças relevantes viram ADR em `docs/adr/NNNN-titulo.md`. Versões: usar a **estável atual**, publicada há mais de 14 dias, fixada.

## Princípios

1. **Estático primeiro.** Páginas geradas no build a partir de `data/products.json`; só a rota de orçamento roda no servidor.
2. **Dados validados.** `products.json` passa por Zod no build; build falha se houver id repetido, imagem inexistente ou campo inválido.
3. **Cliente não é fonte de verdade.** A API remonta o pedido a partir do catálogo.
4. **Sem banco, sem login.** Nada de dados pessoais guardados no servidor.
5. **Tokens de marca** como única fonte de cor/fonte/espaço.

## Stack

| Camada     | Escolha                                                                               | Observação                                                    |
| ---------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Linguagem  | TypeScript (strict)                                                                   |                                                               |
| Framework  | Next.js (App Router)                                                                  | SSG para páginas; Route Handler para `/api/orcamento`         |
| Estilo     | Tailwind + `tokens.css`                                                               | Tokens mapeados no tema; sem hex solto                        |
| Dados      | `data/products.json` + Zod                                                            | Tipos derivados do schema (`z.infer`)                         |
| Estado     | Zustand (ou Context + reducer)                                                        | Lista de orçamento; persistência em `localStorage` versionada |
| E-mail     | Resend (ou SMTP)                                                                      | Domínio verificado; chave só no servidor                      |
| Anti-abuso | honeypot + limite por IP (+ Turnstile se necessário)                                  | ADR                                                           |
| Medição    | ferramenta sem cookies de rastreamento (Plausible, Umami ou Cloudflare Web Analytics) | ADR                                                           |
| Ícones     | lucide-react                                                                          |                                                               |
| Testes     | Vitest (unidade), Playwright (fluxo), axe (acessibilidade), Lighthouse CI             |                                                               |
| Hospedagem | plataforma com funções serverless (ex.: Vercel, Netlify, Cloudflare)                  | ADR; domínio e DNS de e-mail em nome da empresa               |
| Pacotes    | pnpm                                                                                  |                                                               |

## Estrutura de pastas

```
/
├─ CLAUDE.md · docs/ (+ kb/, adr/) · .claude/skills/
├─ data/products.json · assets/ (fonte de marca e fotos originais)
├─ public/ (logos, fotos otimizadas, favicons)
├─ scripts/ (products-check, products-import, optimize-images)
└─ src/
   ├─ app/ (page.tsx, produtos/[slug]/, privacidade/, api/orcamento/route.ts, sitemap.ts, robots.ts, layout.tsx)
   ├─ components/ (layout/, catalog/, quote/, ui/)
   ├─ features/quote/ (store.ts, messages.ts, schema.ts, reference.ts)
   ├─ lib/ (products.ts, format.ts, analytics.ts, rate-limit.ts, email.ts)
   ├─ content/ (landing.ts: textos da página)
   └─ styles/ (tokens.css, globals.css)
```

Regra de dependência: `components` → `features` → `lib`; `lib` não importa de `components`. Lógica de mensagem e de validação **sem React** (testável).

## Módulos-chave

- `lib/products.ts`: carrega e valida `products.json`; expõe `getActiveProducts()`, `getBySlug()`, `getByIds()`. Único ponto de leitura do catálogo.
- `features/quote/messages.ts`: funções **puras** `buildWhatsAppText(order)`, `buildWhatsAppUrl(text)`, `buildEmail(order)`; cobertas por testes (limite de tamanho, agrupamento, escape).
- `features/quote/schema.ts`: schema Zod compartilhado entre formulário e API.
- `features/quote/store.ts`: estado da lista, persistência e saneamento.
- `app/api/orcamento/route.ts`: valida, remonta, limita, envia; resposta mínima.

## Imagens

`scripts/optimize-images`: gera WebP/AVIF e tamanhos responsivos a partir de `assets/fotos` para `public/`. Cartão: 4:5, `sizes` correto, `loading="lazy"` abaixo da dobra; primeira imagem da dobra com `priority`. Orçamento: hero ≤ 150 KB; miniatura de cartão ≤ 40 KB.

## Variáveis de ambiente (`.env.example`)

`NEXT_PUBLIC_SITE_URL` · `NEXT_PUBLIC_WHATSAPP_NUMBER=5571986125301` · `NEXT_PUBLIC_INSTAGRAM_URL` · `NEXT_PUBLIC_SHOW_PRICES=false` · `RESEND_API_KEY` · `QUOTE_TO_EMAIL` · `QUOTE_FROM_EMAIL` · `NEXT_PUBLIC_ANALYTICS_DOMAIN`.

## Segurança e privacidade

Headers (CSP restritiva, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'`); segredos fora do cliente; sem logs com dados pessoais; dependências auditadas (`pnpm audit`) e travadas; ver `docs/kb/06-seguranca-web.md` e `07-privacidade-lgpd-analytics.md`.

## Testes (prioridade)

1. `messages.ts` (WhatsApp e e-mail): conteúdo, limite, agrupamento, escape.
2. `schema.ts` e rota de API: validação, honeypot, ids inválidos, limite.
3. `store.ts`: saneamento do estado salvo, limites, persistência.
4. `products-check`: schema, imagens, ids.
5. e2e (Playwright, celular e desktop): navegar → adicionar → ajustar → finalizar (WhatsApp interceptado) → confirmação.
6. Acessibilidade (axe) nas telas principais; Lighthouse CI com meta ≥ 85.

## Ambientes

Local (`pnpm dev`, e-mail em modo de teste/log sem dados pessoais) · Preview (cada PR) · Produção (domínio da empresa, DNS de e-mail com SPF/DKIM/DMARC).
