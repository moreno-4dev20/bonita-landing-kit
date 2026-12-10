# 01 — Código limpo (adaptado)

> Resumo **próprio** das ideias populares de _Clean Code_ (Robert C. Martin, 2008), reescrito para TypeScript/React. O livro é de 2008 e foi pensado para Java: aplique o **espírito**, não a letra. Para a argumentação completa, leia o livro.

## Ideia central

Código é lido muito mais vezes do que escrito. Escreva para o próximo leitor (inclusive você daqui a seis meses). **Deixe cada arquivo um pouco melhor do que encontrou** (mudanças pequenas e contínuas, nunca reforma gigante).

## 1. Nomes

- O nome diz **o que é** e **por que existe**; se precisa de comentário para explicar, troque o nome.
- Evite siglas e abreviações obscuras; evite nomes que enganam (`list` que não é lista) e diferenças vazias (`data`, `info`, `item2`).
- Pronunciável e pesquisável; **constantes nomeadas** no lugar de números e textos mágicos (`MAX_ITEMS = 40`).
- Componentes/tipos/classes = **substantivos** (`ProductCard`); funções = **verbos** (`buildWhatsAppUrl`); booleanos = pergunta (`isActive`, `hasPhoto`, `canSubmit`).
- **Um termo por conceito** no projeto inteiro (não alternar `pedido`/`orçamento`/`order`/`quote` sem regra; use o glossário de `docs/00`).
- Tamanho proporcional ao escopo: `i` em laço curto é ok; nome de função exportada deve ser descritivo.

## 2. Funções

- **Pequenas** e com **um propósito**; se você descreve com "e" ("valida **e** envia"), divida.
- **Um nível de abstração** por função: não misture regra de negócio com detalhes de formatação ou de rede.
- **Poucos parâmetros** (ideal ≤ 3). Muitos? agrupe em objeto nomeado. Evite **argumento booleano** que muda o comportamento (`render(true)`): crie duas funções.
- **Sem efeitos colaterais escondidos.** Função que consulta não altera; função que altera deixa claro no nome. Prefira **funções puras** para regra de negócio.
- **Retorno antecipado** (guard clauses) em vez de `if` aninhado em cascata.
- Evite duplicação: lógica repetida vira função com nome. (Duplicação **acidental pequena** é melhor que abstração errada: espere o terceiro uso.)
- Cuidado com **condicionais complexas**: dê nome à condição (`const isEligible = ...`) ou extraia função.
- Leia o arquivo de cima para baixo como um texto: o que chama vem **antes** do que é chamado.

## 3. Comentários

- O melhor comentário é o código que dispensa comentário. **Reescreva** antes de comentar.
- Comente o **porquê**: decisão não óbvia, restrição externa, aviso, `TODO` com dono e contexto.
- Evite comentários que repetem o código, que mentem (desatualizados), blocos de código morto comentado e "diário de alterações" (o Git já guarda).
- Documente APIs públicas (parâmetros, erros, exemplos) quando o contrato não for evidente pelos tipos.

## 4. Formatação

- **Formatação automática** (Prettier + ESLint); discussão de estilo termina na ferramenta.
- Conceitos relacionados juntos; linha em branco separa ideias; arquivos curtos e focados; linhas curtas.
- Importações organizadas; ordem consistente dentro dos arquivos.

## 5. Dados, objetos e limites de módulo

- Escolha consciente: **dados simples + funções** (estilo funcional, comum em TS) ou **objetos com comportamento e invariantes**. Não misture sem motivo.
- Não exponha estrutura interna além do necessário. Evite **cadeias longas** (`a.b.c.d.value`) que acoplam ao formato de terceiros: peça ao objeto/função o que precisa.
- Tipos do domínio **derivados do schema** de validação (`z.infer`) para ter uma fonte única.
- **Encapsule o que você não controla:** e-mail, analytics, WhatsApp, pagamentos ficam atrás de **adaptadores** (`lib/email.ts`); o resto do código depende da sua interface, não do fornecedor.

## 6. Erros

- Valide **nas bordas** (entrada de formulário, API, arquivo de dados) e fale a verdade ao usuário com mensagens úteis.
- Sem `null`/`undefined` como sinal de erro silencioso: use **tipos que expressam ausência/erro** (uniões discriminadas, resultados) e trate todos os casos (`never` para exaustividade).
- Não engula exceções; não faça `catch` vazio; registre com contexto **sem dados pessoais**.
- `try` com escopo pequeno; trate no nível que sabe o que fazer.

## 7. Testes

- Testes são código de primeira classe: **legíveis**, uma ideia por teste, estrutura _preparar → agir → verificar_.
- Ideal **F.I.R.S.T.**: rápidos, independentes, repetíveis, autoverificáveis, escritos a tempo.
- Teste **comportamento observável**, não detalhe de implementação; cubra **casos de borda** (vazio, limite, inválido).
- Para regra de negócio, escreva o teste **primeiro**; deve falhar pelo motivo certo antes de passar.
- Cobertura é sinal, não meta.

## 8. Módulos, classes e componentes

- **Pequenos e coesos**; cada um com **uma razão para mudar**. Se mudanças não relacionadas tocam o mesmo arquivo, divida.
- **Dependências apontam para dentro:** regra de negócio não importa de UI nem de framework; UI importa regra.
- Prefira **composição** a herança e a prop drilling longo (use composição de componentes, contexto com parcimônia).
- Separe **construção** de **uso**: criar dependências (clientes, configurações) num ponto e injetar onde se usa, o que facilita testar.

## 9. Design simples (critério de parada)

Em ordem: (1) **passa nos testes**; (2) **sem duplicação de conhecimento**; (3) **expressa a intenção**; (4) **o mínimo de elementos** (sem abstração, camada ou arquivo que não paga o aluguel). Não generalize "para o futuro" sem necessidade presente.

## 10. Refatorar com segurança

- Só sob **testes** (ou crie-os antes). **Passos pequenos**, um tipo de mudança por commit, **nunca misture** refatoração com mudança de comportamento.
- Ordem prática: renomear → extrair função → remover duplicação → mover para o módulo certo → simplificar condicionais → remover código morto.
- Se não consegue verificar que o comportamento não mudou, **pare e diga**.

## 11. Sinais de problema (cheiros) — varra o código procurando

- **Funções/arquivos grandes**, muitos parâmetros, muitos níveis de indentação.
- **Duplicação** (copiar e colar), constantes e textos mágicos repetidos.
- **Código morto**: variáveis, funções, importações, props e ramos que nunca executam.
- **Nomes vagos** ou inconsistentes; mesma coisa com dois nomes.
- **Inveja de funcionalidade:** função que mexe mais nos dados de outro módulo do que nos seus.
- **Acoplamento escondido:** ordem de chamadas que precisa ser lembrada, estado global compartilhado, efeitos ocultos.
- **Condicionais repetidas** pelo mesmo critério em vários lugares (candidata a polimorfismo/tabela/mapa).
- **Comentários que compensam código confuso.**
- **Testes frágeis, lentos ou que testam implementação**; `console.log` esquecido; `any` espalhado; `// eslint-disable` sem motivo.
- **Abstração prematura:** camadas e interfaces com um único uso e sem razão.

## 12. Adaptação para React, Next.js e TypeScript

- **Componente = uma responsabilidade.** Se mistura busca de dados, regra e apresentação, extraia **hooks** e **funções puras**.
- Props **poucas e tipadas**; evite `any`; prefira **uniões discriminadas** a vários booleanos; nomeie handlers `onX` (prop) e `handleX` (implementação).
- **Não duplique estado**: derive valores em vez de guardá-los (`itemsCount` vem de `items`). Efeitos (`useEffect`) servem para sincronizar com o mundo externo, **não para calcular**.
- Lógica de negócio **fora** do JSX e fora do componente (testável sem renderizar).
- Em Next.js: **Server Components por padrão**, `'use client'` só nas folhas interativas; dados e metadados no servidor; rotas de API finas que chamam serviços.
- Organização **por funcionalidade** (`features/quote/…`) com arquivos que mudam juntos próximos.
- Estilos via **tokens**; sem valores soltos repetidos; variantes de componente centralizadas.

## 13. Checklist de revisão (use e cite o item violado)

- [ ] Cada nome revela intenção? Há termos diferentes para o mesmo conceito?
- [ ] Alguma função faz mais de uma coisa ou mistura níveis de abstração?
- [ ] Há parâmetros demais, flags booleanas ou efeitos colaterais escondidos?
- [ ] Há duplicação de conhecimento (não só de texto)?
- [ ] Comentários explicam o porquê, ou compensam código confuso?
- [ ] Erros são tratados nas bordas, com tipos e mensagens claras? Algum `catch` vazio?
- [ ] Integrações externas estão atrás de adaptadores?
- [ ] A regra de negócio é pura e testada? Há teste para os casos de borda?
- [ ] Dependências apontam na direção certa (UI → regra, nunca o contrário)?
- [ ] Existe código morto, `any`, `console.log`, constantes mágicas?
- [ ] O componente tem uma responsabilidade? O estado é mínimo e derivado?
- [ ] A mudança é pequena, legível e reversível?

## 14. Quando NÃO aplicar à risca

- **Contexto manda:** protótipo descartável não precisa da mesma estrutura de produto.
- **Funções minúsculas demais** espalham a lógica e atrapalham a leitura; divida quando melhora a compreensão, não por cota.
- **Consistência com o projeto** vale mais que a preferência pessoal.
- Não refatore por gosto no meio de uma entrega; registre e faça depois, sob testes.
