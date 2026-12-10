# 05 — UX e telas

Mobile-first (a maioria vem do WhatsApp/Instagram). Alvos de toque ≥ 44 px, foco visível, sem rolagem horizontal.

## Landing (rota `/`)

1. **Cabeçalho fixo:** logo (símbolo + nome), links (Produtos, Como pedir, Contato), botão **Minha lista (N)**. No celular: logo + botão da lista.
2. **Abertura (hero):** título (ver propostas em `docs/01`), subtítulo curto, botões **Ver produtos** (âncora) e **Falar no WhatsApp**; foto de produto ou composição de 3 potes; faixa do padrão geométrico no rodapé da seção.
3. **Categorias:** 4 cartões grandes (Amendoim, Conservas, Petiscos, Ovos) que rolam até o catálogo já filtrado.
4. **Destaques:** 4 a 6 produtos com `destaque: true`.
5. **Catálogo:** busca por nome; filtro por categoria (chips, rolável); grade 2 colunas no celular, 3–4 no desktop; ordenação por `ordem`.
6. **Como pedir seu orçamento:** 3 passos (Escolha → Monte sua lista → Envie pelo WhatsApp e e-mail).
7. **Sobre a Bonita:** parágrafo curto e verdadeiro (a partir do que o cliente aprovar), foto de ambiente.
8. **Contato e rodapé:** WhatsApp (Neto), Instagram, e-mail, [endereço/horário a confirmar], CNPJ, links Privacidade.

## Cartão de produto

Foto 4:5 · nome · etiqueta de marca (se ≠ Bonita) · medida · [preço, se habilitado] · **Adicionar à lista**. Após adicionar: botão vira **− qtd +** e link "Ver lista". Clique no cartão abre **detalhes**.

## Detalhes do produto (`/produtos/[slug]` e quadro rápido)

Galeria (1 foto + placeholders), nome, marca, medida, descrição curta [pendente], **ingredientes** (se houver), **informação nutricional** (tabela do rótulo, se houver), conservação [pendente], botão adicionar com quantidade, "Produtos relacionados" (mesma categoria).

## Minha lista (gaveta/tela cheia)

Lista de itens com foto pequena, nome, medida, **− qtd +**, remover; resumo "N itens"; botão **Continuar** (formulário) e link "Continuar escolhendo"; estado vazio com sugestão ("Sua lista está vazia. Veja os destaques.").

## Formulário de envio

Campos de `docs/03`; validação no envio **e** por campo; mensagens de erro claras ao lado do campo; botão **Enviar orçamento** (desabilitado durante o envio); texto de apoio: "Vamos abrir o WhatsApp com seu pedido pronto e também enviar por e-mail."

## Confirmação

Referência do pedido, resumo, botões **Abrir WhatsApp de novo**, **Copiar mensagem**, **Voltar ao catálogo**; aviso de e-mail enviado/falho.

## Acessibilidade

- Gaveta/modal com **foco preso**, `Esc` fecha, foco retorna ao botão que abriu, `aria-modal`.
- Contador da lista com `aria-live="polite"`; botões de quantidade com rótulos ("Aumentar quantidade de Batata a vinagrete").
- Imagens com `alt` descritivo ("Pote de amendoim crocante sabor pimenta"); decorativas com `alt=""`.
- Ordem de tabulação lógica, links de pular conteúdo, um `h1` por página, hierarquia de títulos.
- Cores e contraste conforme `docs/01`; **nunca** transmitir estado só por cor.
- Respeitar `prefers-reduced-motion`.

## Estados

Carregando (esqueletos), vazio, erro de envio, sem resultados na busca ("Nenhum produto encontrado. Limpar filtros"), offline.
