# 02 — React, Next.js e TypeScript

> Princípios estáveis. **Detalhes de versão** (cache, APIs novas, convenções de arquivo) mudam: confirme na documentação oficial da versão instalada.

## TypeScript

- `strict: true`; **sem `any`** (use `unknown` e estreite). Evite asserções `as` sem validação.
- **Tipos do domínio derivados do schema Zod** (`z.infer`): uma fonte de verdade para formulário, API e dados.
- **Uniões discriminadas** para estados (`{ status: 'idle' } | { status: 'error', code: string }`) em vez de vários booleanos; `switch` exaustivo com `never`.
- Retornos explícitos em funções exportadas; `readonly` para dados que não mudam; `satisfies` para validar constantes sem perder o tipo.
- Config: aliases de caminho (`@/`), `noUncheckedIndexedAccess` quando viável.

## React

- **Componentes puros**: mesma entrada, mesma saída. Efeitos só para sincronizar com o exterior.
- **Estado mínimo e derivado**: o que dá para calcular, não guarde. Suba o estado só até o ancestral comum necessário; para estado complexo, `useReducer`; para estado global simples e persistente, uma biblioteca pequena (ex.: Zustand).
- **Composição** (`children`, slots) em vez de props de configuração em excesso; evite prop drilling profundo.
- **Chaves estáveis** em listas (id do dado, nunca índice quando a lista muda).
- **Memoização** (`useMemo`, `useCallback`, `memo`) só depois de medir.
- **Formulários:** rótulos associados, validação por campo e no envio, mensagens de erro ligadas ao campo (`aria-describedby`), `autocomplete` correto.
- **Acessibilidade embutida:** elementos semânticos (`button`, `a`, `label`), foco gerenciado em modais, `aria-live` para atualizações dinâmicas.
- **Erros e carregamento:** limites de erro (`error.tsx`/Error Boundary), estados de carregamento e vazio visíveis.

## Next.js (App Router)

- **Server Components por padrão**; `'use client'` apenas nas folhas que precisam de interatividade/estado/APIs do navegador. Mantenha o limite cliente **o mais baixo possível** na árvore.
- **Dados no servidor**; páginas estáticas (SSG) quando o conteúdo vem de arquivo/CMS no build; `generateStaticParams` para rotas dinâmicas conhecidas.
- **Metadados** pela API de metadata (título, descrição, Open Graph, canonical); `sitemap`/`robots` por arquivo de convenção.
- **`next/image`** (dimensões, `sizes`, `priority` só para a imagem principal) e **`next/font`** (self-host, subset).
- **Route Handlers** para API: validar entrada (Zod), limitar tamanho/requisições, resposta mínima, nada de segredo no cliente.
- **Variáveis de ambiente:** `NEXT_PUBLIC_*` vai para o navegador — **nunca** coloque segredo nelas.
- **Cache:** entenda o comportamento padrão da versão em uso; não assuma.
- Evite bibliotecas pesadas no cliente; carregue sob demanda (`dynamic`) o que não é crítico.

## Tailwind e estilo

- **Tokens** como fonte única (cores, fontes, espaçamentos); evite valores arbitrários repetidos.
- Variantes de componente centralizadas (ex.: `cva`); classes ordenadas pelo plugin do Prettier.
- Estados de foco, hover e `disabled` sempre definidos; respeite `prefers-reduced-motion`.

## Lint e verificação

ESLint com `eslint-plugin-react-hooks` e `jsx-a11y`; `typecheck` no CI; Prettier; `no-console` (exceto erros tratados); proibir `// @ts-ignore` sem justificativa.

## Checklist de revisão

- [ ] Algum `any`/asserção sem validação? Tipos vêm do schema?
- [ ] Estado duplicado ou efeito que deveria ser cálculo?
- [ ] `'use client'` está só onde precisa? Há JS desnecessário no cliente?
- [ ] Dados e metadados no servidor? SSG onde dá?
- [ ] Alguma variável secreta com prefixo `NEXT_PUBLIC_`?
- [ ] Rota de API valida, limita e responde o mínimo?
- [ ] Listas com chaves estáveis? Formulários acessíveis?

## Quando não aplicar

Protótipos rápidos podem pular memoização/estrutura; nunca pule validação de entrada nem tipos nas bordas.
