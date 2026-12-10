# 09 — Testes e qualidade

## Estratégia (pirâmide)

1. **Unidade** (Vitest): regra de negócio e funções puras — rápidas e numerosas.
2. **Componente/integração** (Testing Library): comportamento visível do componente, sem detalhes internos.
3. **Ponta a ponta** (Playwright): poucos fluxos **críticos**, em celular e desktop.
4. **Acessibilidade** (axe) e **desempenho** (Lighthouse CI) como portões automáticos.
5. **Exploratório manual**: uma sessão curta antes de cada entrega (navegador real, celular real).

## O que testar primeiro

- Funções que **montam mensagens**, calculam, validam e normalizam (telefone, quantidade, referência).
- **Validação de API** (entrada válida/ inválida, limites, honeypot, ids desconhecidos).
- **Estado persistido** (saneamento de dados antigos/corrompidos).
- **Dados** (schema do catálogo, imagens existentes, ids únicos).
- Fluxo principal de ponta a ponta.

## Boas práticas

- Teste **comportamento**, não implementação; nome do teste descreve a regra ("limita a mensagem a 1.800 caracteres agrupando por categoria").
- _Preparar → agir → verificar_; **um conceito por teste**; dados de teste claros (builders), sem dependência entre testes.
- **Mocks só nas bordas** (rede, e-mail, relógio, aleatoriedade); fixe tempo e aleatoriedade para repetir resultados.
- **Casos de borda**: vazio, mínimo, máximo, caracteres especiais/emoji, falha de rede, resposta lenta.
- **TDD para regra de negócio**: escreva o teste, veja falhar pelo motivo certo, implemente.
- Evite **flakiness**: espere condições (não `sleep`), isole estado, rode em CI.
- Cobertura é **sinal**; foque no risco, não no percentual.

## Portões de CI

`lint` + `typecheck` + testes + `build` em todo PR; axe e Lighthouse nas telas principais; falha bloqueia o merge. Relatórios de teste e de acessibilidade ficam anexados ao PR.

## Definição de pronto (modelo)

- Critérios de aceite atendidos; testes novos para a regra alterada; CI verde.
- Sem `console.log`/código morto; docs atualizados; checklist da KB relevante revisado.
- Evidência real (saída de comandos, capturas) — nunca "deve funcionar".

## Checklist de revisão

- [ ] Há teste para cada regra nova e cada caso de borda relevante?
- [ ] Os testes falhariam se a regra quebrasse?
- [ ] Não dependem de ordem, hora, rede real ou aleatoriedade?
- [ ] E2E cobre só o essencial e é estável?
- [ ] CI roda tudo e bloqueia quebra?

## Quando não aplicar

Não escreva testes para código descartável nem para detalhes visuais triviais; invista onde um erro custa dinheiro, confiança ou segurança.
