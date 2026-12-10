---
name: clean-code-review
description: Revisa e refatora código seguindo os princípios de código limpo adaptados em docs/kb/01-clean-code.md (nomes, funções pequenas, duplicação, erros, testes, módulos, React/Next/TypeScript). Use ao revisar um diff, ao refatorar, ao avaliar a qualidade ou a arquitetura do código, ou antes de encerrar uma tarefa.
---

# Revisão de código limpo

## Quando usar

Ao terminar uma tarefa, ao revisar um PR/diff, quando o usuário pedir avaliação de qualidade ou de arquitetura, ou antes de refatorar.

## Passos

1. **Leia** `docs/kb/01-clean-code.md` (principalmente a seção "Sinais de problema" e o "Checklist de revisão") e, conforme o código, `docs/kb/02-react-nextjs-typescript.md` e `docs/kb/09-testes-e-qualidade.md`. O `CLAUDE.md` e `docs/` do projeto têm precedência.
2. **Delimite o escopo**: os arquivos criados/alterados na tarefa (use `git diff` e `git status`) ou a pasta indicada.
3. **Varra** cada arquivo procurando: funções/arquivos grandes; parâmetros demais e flags booleanas; duplicação; nomes vagos ou inconsistentes (compare com o glossário de `docs/`); números e textos mágicos; condicionais complexas; efeitos colaterais escondidos; erros engolidos; `any`, `console.log`, código morto, `eslint-disable` sem motivo; estado duplicado e `useEffect` que calcula; regra de negócio dentro de componente; integrações sem adaptador; dependências na direção errada; testes ausentes para regra de negócio.
4. **Priorize** pelo risco (corretude, segurança e privacidade primeiro; depois manutenção e estilo).
5. **Entregue um relatório** (formato abaixo). **Não altere código** sem aprovação, a menos que o usuário tenha pedido a refatoração.
6. **Se for refatorar (com aprovação):** só com testes passando antes e depois; **passos pequenos**; um tipo de mudança por commit; **nunca misture** refatoração com mudança de comportamento; rode lint, typecheck, testes e build e **mostre o resultado real**. Se não conseguir verificar que o comportamento não mudou, pare e diga.

## Formato do relatório

```
## Resumo (3 linhas)
## Crítico (corrigir agora)      — arquivo:linha · problema · item da KB · correção sugerida
## Importante (nesta entrega)    — idem
## Depois (dívida técnica)       — idem
## O que está bom                — 3 a 5 pontos para preservar
## Não verificado                — o que você não conseguiu checar e por quê
```

## Regras

- Cite **arquivo e linha** e o **item** da KB. Seja específico e proporcional: não proponha reforma gigante nem abstração prematura.
- **Consistência com o projeto** vence preferência pessoal. Não "melhore" fora do escopo.
- Seja honesto sobre limites: não afirme que algo funciona se não rodou.
