# Base de conhecimento (KB) — como usar

Guias curtos para o agente **revisar e orientar** a construção de projetos web. Escritos **em palavras próprias** e adaptados a **TypeScript, React e Next.js**; não reproduzem livros. Onde há uma fonte conhecida, ela é citada só como referência para leitura.

## Precedência (do mais forte ao mais fraco)

1. Pedido explícito do dono do projeto.
2. `CLAUDE.md` e `docs/` do projeto (escopo, regras, dados).
3. Esta KB (boas práticas gerais).
   Em caso de conflito, **vence o projeto**; registre a divergência em `docs/08-decisoes-pendentes.md`.

## Como o agente deve usar a KB

- **Antes de criar código novo:** consulte o arquivo do tema (ex.: formulário → `03` e `07`).
- **Ao revisar/refatorar:** use as skills em `.claude/skills/` (cada uma aponta para os arquivos certos).
- **Não aplique regra como dogma.** Cada guia diz quando _não_ aplicar. Priorize legibilidade, consistência com o projeto e entrega.
- **Verifique versões e detalhes que mudam rápido** (Next.js, Tailwind, bibliotecas) na documentação oficial; a KB traz princípios, não números de versão.

## Mapa

| Arquivo                             | Tema                                                  | Quando consultar                                |
| ----------------------------------- | ----------------------------------------------------- | ----------------------------------------------- |
| `01-clean-code.md`                  | Código limpo (adaptado de _Clean Code_, R. C. Martin) | Sempre que escrever, revisar ou refatorar       |
| `02-react-nextjs-typescript.md`     | React, Next.js e TypeScript                           | Componentes, rotas, estado, dados               |
| `03-acessibilidade-wcag.md`         | Acessibilidade (WCAG 2.2 AA)                          | Toda interface                                  |
| `04-performance-core-web-vitals.md` | Desempenho e Core Web Vitals                          | Imagens, fontes, JS, entrega                    |
| `05-seo-e-local.md`                 | SEO técnico e presença local                          | Metadados, dados estruturados, perfil local     |
| `06-seguranca-web.md`               | Segurança de aplicações web                           | APIs, formulários, segredos, dependências       |
| `07-privacidade-lgpd-analytics.md`  | LGPD, cookies e medição                               | Formulários, analytics, política de privacidade |
| `08-copy-e-conversao-honesta.md`    | Texto, conversão e alegações                          | Landing pages, catálogos, chamadas para ação    |
| `09-testes-e-qualidade.md`          | Estratégia de testes e CI                             | Qualquer regra de negócio                       |
| `10-git-e-code-review.md`           | Git, commits e revisão                                | Todo commit/PR                                  |

## Formato dos guias

Cada guia traz: **princípios**, **checklist de revisão**, **sinais de problema** e **quando não aplicar**. Use o checklist ao auditar e cite o item violado (arquivo e linha) no relatório.
