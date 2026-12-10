# 10 — Git, commits e revisão de código

## Commits

- **Conventional Commits:** `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`, `perf:`, `style:`. Escopo opcional (`feat(quote): …`). Assunto no imperativo, ≤ ~72 caracteres.
- **Atômicos:** uma ideia por commit; o projeto compila e os testes passam em cada commit.
- **Nunca misture** refatoração com mudança de comportamento. Nunca commite segredos, `.env`, arquivos grandes gerados ou `node_modules`.
- Corpo do commit explica o **porquê** quando não for óbvio.

## Branches e PRs

- Branches curtas (`feat/lista-orcamento`); PR **pequeno** (idealmente < ~400 linhas de mudança relevante).
- Descrição do PR: **o quê**, **por quê**, **como testar**, riscos, capturas de tela quando houver UI, pendências.
- Rebase/merge limpo; histórico legível. Proteja a branch principal (CI obrigatório).

## Revisão (inclusive de código gerado por IA)

- **Você é responsável por todo o diff.** Leia linha a linha; peça explicação do que não entender.
- Verifique: **corretude** (faz o que os critérios pedem), **escopo** (nada além do pedido), **segurança**, **privacidade**, **acessibilidade**, **desempenho**, **testes**, **legibilidade** (checklist de `01-clean-code.md`).
- Desconfie de: dependências novas, `any`, `// eslint-disable`, `try/catch` que engole erro, textos/valores inventados, comentários que mentem, mudanças em arquivos não relacionados, **trechos copiados sem entender**.
- Comentários de revisão: específicos, respeitosos, com **motivo** e sugestão; separe **bloqueante** de **sugestão**.

## Versionamento e entrega

- **SemVer** para bibliotecas; para sites, tags por entrega.
- Changelog curto por entrega (o que mudou para o cliente).
- Deploy de **preview** por PR; produção só da branch principal, com CI verde.
- Plano de **rollback** conhecido (reverter deploy/commit).

## Checklist de PR

- [ ] Título e descrição claros (o quê, por quê, como testar)?
- [ ] Mudança pequena e focada? Refatoração separada?
- [ ] Testes e CI verdes? Resultado real anexado?
- [ ] Sem segredos, sem dados pessoais em logs, sem código morto?
- [ ] Docs/backlog atualizados? Pendências registradas?
