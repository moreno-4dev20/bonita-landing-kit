---
name: web-quality-audit
description: Audita um projeto web quanto a acessibilidade (WCAG 2.2 AA), desempenho (Core Web Vitals), SEO, segurança e privacidade (LGPD), usando os guias de docs/kb. Use antes de entregas, após mudar interface, formulários, imagens, scripts ou dependências, ou quando o usuário pedir uma auditoria geral de qualidade web.
---

# Auditoria de qualidade web

## Passos

1. **Leia** os guias aplicáveis em `docs/kb/`: `03-acessibilidade-wcag.md`, `04-performance-core-web-vitals.md`, `05-seo-e-local.md`, `06-seguranca-web.md`, `07-privacidade-lgpd-analytics.md` (e `02-react-nextjs-typescript.md` se precisar). O `CLAUDE.md`/`docs/` do projeto têm precedência.
2. **Rode o que existir** e registre o resultado **real**: `lint`, `typecheck`, testes, `build`; e, se disponíveis, axe, Lighthouse/PageSpeed (celular), `pnpm audit`. Se uma ferramenta não estiver instalada, **diga** e use verificação manual; não invente números.
3. **Acessibilidade:** navegue só por teclado, confira foco visível e ordem, modais (foco preso, `Esc`, retorno), rótulos e erros de formulário, `alt`, hierarquia de títulos, `lang`, alvos de toque, zoom 200% e 320 px. **Calcule o contraste** dos pares de cor usados (mostre a conta) e compare com a tabela do projeto, se existir.
4. **Desempenho:** imagens (formato, tamanho, dimensões, `priority`/lazy), fontes (subset, pesos), JS no cliente (`'use client'` desnecessário, dependências pesadas), scripts de terceiros, CLS. Meta do projeto no `CLAUDE.md`/`docs`.
5. **SEO:** `title`/`description`, canonical, Open Graph, sitemap/robots, JSON-LD (sem avaliações inventadas; `offers` só com preço visível).
6. **Segurança:** validação no servidor, limites, honeypot, segredos (nenhum em `NEXT_PUBLIC_*`), cabeçalhos, `dangerouslySetInnerHTML`, dependências, logs sem dados pessoais.
7. **Privacidade:** campos coletados × finalidade, aviso e política, cookies/rastreadores, eventos de medição sem dados pessoais.
8. **Entregue o relatório** (abaixo). **Não corrija** sem aprovação, salvo pedido explícito.

## Formato do relatório

```
## Resultado das ferramentas (comandos e saídas reais; o que não rodou)
## Crítico   — arquivo:linha · problema · critério (WCAG/OWASP/LGPD/CWV) · correção
## Importante
## Depois
## Pontos fortes
## Não verificado
```

## Regras

- Priorize **risco ao usuário** (acessibilidade bloqueante, vazamento, enganos) antes de estética.
- Cada achado: **evidência** (arquivo e linha, ou captura/saída), **critério** violado e **correção** concreta.
- Não faça afirmações jurídicas; sinalize "validar com responsável legal".
