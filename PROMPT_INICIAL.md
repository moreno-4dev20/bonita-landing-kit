# Prompts prontos — Bonita Alimentos

Cole um prompt por vez no Claude Code, com a pasta do projeto aberta.

---

## Prompt 0 — Reconhecimento (sempre o primeiro)

```
Você vai me ajudar a construir a landing page com catálogo e lista de orçamento da Bonita Alimentos.

Antes de escrever código:
1. Leia CLAUDE.md, todos os arquivos de docs/ (inclusive docs/kb/), data/products.json e assets/brand/tokens.css.
2. Resuma em no máximo 15 linhas: o objetivo, o fluxo (catálogo → lista → WhatsApp + e-mail), o que está FORA do escopo, a stack e as regras de ouro.
3. Liste inconsistências ou dúvidas que encontrou nos documentos e nos dados (ex.: ingredientes, pesos, marca Jumirim), com sua sugestão.
4. Diga qual é a primeira tarefa de docs/07-backlog.md e proponha o plano dela.

Não crie nem altere arquivos ainda. Espere minha aprovação.
```

## Prompt 1 — Executar uma tarefa do backlog (reutilizável)

```
Vamos executar a tarefa <ID> do docs/07-backlog.md (ex.: B00).

1. Releia os docs relevantes.
2. Proponha um plano curto (arquivos, decisões, testes) e espere meu "ok".
3. Implemente em passos pequenos, um commit por passo (Conventional Commits).
4. Rode lint, typecheck, testes e build e mostre o resultado REAL (se algo não rodou, diga).
5. Use a skill clean-code-review nos arquivos que você criou ou alterou e corrija o que for necessário.
6. Marque a tarefa no backlog, atualize docs e registre suposições em docs/08-decisoes-pendentes.md.
7. Resumo: o que foi feito e o que ficou pendente. Não avance sem eu pedir.
```

## Prompt 2 — Identidade visual no código (B01)

```
Implemente a identidade visual de docs/01-identidade-visual.md: tokens no tema, fontes com next/font (Alegreya Sans nos títulos e Nunito no corpo), logo e símbolo em public/, favicon a partir do símbolo e o padrão geométrico como utilitário.
Crie uma página de teste com paleta, tipografia, botões, etiquetas e cartão de produto. Confira o contraste de TODOS os pares de cor usados com a tabela do documento e me mostre os resultados. Não use hex solto nos componentes.
```

## Prompt 3 — Lista de orçamento (B07 a B11)

```
Implemente o fluxo de orçamento exatamente como em docs/03-fluxo-orcamento.md.
Pontos críticos: (1) a API remonta o pedido a partir de data/products.json e ignora nome/preço vindos do cliente; (2) no clique de Enviar, abrir o WhatsApp de forma SÍNCRONA e disparar o fetch com keepalive sem await; (3) mensagem do WhatsApp com limite de ~1.800 caracteres e agrupamento por categoria; (4) honeypot, limite por IP, sem persistência e sem logs com dados pessoais; (5) a mesma referência no WhatsApp e no e-mail.
Escreva os testes das funções puras de mensagem e da validação ANTES da implementação e mostre-os falhando; depois implemente até passarem.
```

## Prompt 4 — Auditoria de qualidade (use antes de cada entrega)

```
Use as skills web-quality-audit, landing-page-audit e clean-code-review para auditar o projeto como revisor externo. Entregue uma lista priorizada (crítico / importante / depois) com arquivo e linha, cobrindo: acessibilidade (WCAG 2.2 AA), desempenho (Core Web Vitals), SEO, segurança, privacidade (LGPD), honestidade do conteúdo (alegações, preços, alergênicos), conformidade com docs/ e qualidade de código. Não corrija nada sem eu aprovar.
```

## Prompt 5 — Conferir os dados do catálogo

```
Use a skill catalog-data-check: compare data/products.json com assets/originais/tabela-precos-bonita.xlsx e com os rótulos em assets/originais/rotulos-18x9.pdf. Liste divergências de nome, peso, preço, ingredientes e marca, e tudo o que ainda é "confirmar". Não altere os dados; apenas relate.
```

## Prompt 6 — Retomar depois de uma pausa

```
Estamos retomando o projeto Bonita. Leia CLAUDE.md, docs/07-backlog.md (veja o que está marcado), docs/08-decisoes-pendentes.md e o git log recente. Resuma onde paramos, o que está pendente e qual é a próxima tarefa. Não altere nada até eu confirmar.
```

---

## Boas práticas

- Uma tarefa por vez, um commit por tarefa; aprove o plano antes do código.
- Leia os diffs; peça testes para tudo que é regra (mensagens, validação, estado da lista).
- Nunca cole chaves ou senhas no chat; use `.env.local`.
- Não deixe o agente inventar texto, preço, alergênico ou alegação; dúvida vai para `docs/08`.
- Valide as decisões D1 a D7 de `docs/08` com o Neto **antes** de publicar.
