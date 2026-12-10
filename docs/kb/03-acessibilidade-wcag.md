# 03 — Acessibilidade (WCAG 2.2, nível AA)

Meta: **toda a interface utilizável por teclado, leitor de tela, zoom e baixa visão**. Em sites brasileiros, acessibilidade também é boa prática de mercado e reduz risco.

## Princípios (POUR)

**Perceptível · Operável · Compreensível · Robusto.**

## Estrutura e semântica

- `lang="pt-BR"`; **um `h1`** por página; hierarquia de títulos sem pular níveis; landmarks (`header`, `nav`, `main`, `footer`); **link "pular para o conteúdo"**.
- Use o elemento certo: `button` para ação, `a` para navegação; nunca `div` clicável. ARIA só quando o HTML não resolve ("sem ARIA é melhor que ARIA errado").
- Títulos de página únicos e descritivos.

## Cor e contraste

- Texto normal ≥ **4,5:1**; texto grande (≥ 24 px, ou ≥ 18,66 px em negrito) ≥ **3:1**; **componentes de interface e gráficos** ≥ **3:1** contra o fundo.
- **Nunca** transmitir informação só por cor (acrescente texto, ícone ou padrão).
- Verifique estados: foco, hover, desabilitado, erro.

## Teclado e foco

- Tudo operável por teclado; **ordem de foco lógica**; foco **sempre visível** e **não encoberto** por cabeçalho fixo ou gaveta.
- **Modais/gavetas:** foco vai para dentro ao abrir, fica preso, `Esc` fecha, foco retorna ao elemento que abriu; fundo inerte para leitores de tela (`aria-modal`/`inert`).
- Sem armadilhas de teclado.

## Alvos de toque e movimento

- Alvo mínimo de **24×24 px** (WCAG 2.2); **mire em 44×44 px** no celular, com espaçamento.
- Respeite `prefers-reduced-motion`; sem animação que pisque ou role automaticamente sem controle.

## Imagens e mídia

- `alt` descreve **função ou conteúdo** ("Pote de amendoim crocante sabor pimenta"); decorativas com `alt=""`. Evite texto dentro de imagens (e, se houver, repita-o no HTML).
- Vídeo/áudio: legendas e controles acessíveis.

## Formulários

- **Rótulo visível** associado a cada campo (`label for`/`htmlFor`); instruções antes do campo; `autocomplete` correto (`name`, `tel`, `email`).
- Erros: identificar o campo, **explicar como corrigir**, ligar com `aria-describedby`, mover o foco para o primeiro erro; não apagar o que o usuário digitou.
- Campos obrigatórios indicados em texto, não só com asterisco colorido.

## Conteúdo dinâmico

- Atualizações (contador da lista, mensagens de sucesso/erro) em região `aria-live` (`polite`; `assertive` só para erros críticos).
- Estados de carregamento anunciados; botões de ação com rótulo claro ("Adicionar Batata a vinagrete à lista").

## Zoom e reflow

- Funciona com **zoom de 200%** e em **320 px** de largura sem rolagem horizontal (exceto tabelas/mapas); texto redimensionável; sem altura fixa que corte conteúdo.

## Como testar (rápido e eficaz)

1. **Só teclado:** percorra a página inteira e o fluxo principal (Tab, Shift+Tab, Enter, Espaço, Esc).
2. **axe** (extensão ou `@axe-core/playwright`) nas telas principais.
3. **Zoom 200%** e viewport 320 px.
4. **Leitor de tela** (NVDA/VoiceOver) no fluxo principal.
5. Verificar contraste de todos os pares usados.

## Checklist de revisão

- [ ] Um `h1`; hierarquia ok; landmarks; `lang` correto; link de pular?
- [ ] Contraste AA em texto, ícones e bordas de campos?
- [ ] Foco visível, ordem lógica, nada encoberto?
- [ ] Modais com foco preso, `Esc` e retorno do foco?
- [ ] Alvos ≥ 44 px no celular?
- [ ] `alt` adequado; sem texto em imagem?
- [ ] Formulários com rótulos, erros ligados e `autocomplete`?
- [ ] Mudanças dinâmicas anunciadas? Movimento respeita preferência?

## Quando não aplicar

Não há exceção para o nível AA em interface pública. Se algo for inviável, registre como débito com justificativa.
