# 01 — Identidade visual (sistema estruturado)

> Base: manual do logo (`assets/originais/logo-manual-bonita.pdf`), rótulos 18×9 e catálogo. O manual diz: símbolo a partir da **inicial do nome**; **vermelho = alimentos quentes**; **verde = natureza e leveza**; cores que sugerem **qualidade e autenticidade**; fonte de **fácil leitura, modificada graficamente**. Este documento organiza isso em regras reutilizáveis. Cores **derivadas** (marcadas) são propostas e precisam de aprovação do cliente.

## 1. Essência da marca

Quente, autêntica e leve; sabor popular, bem apresentado. A pimenta-símbolo une o **vermelho** (calor, tempero) ao **verde** (frescor, natureza). Personalidade: **calorosa, direta, confiável, um pouco brincalhona**. Não é luxo, não é industrial frio.

## 2. Logo

Arquivos: `assets/brand/logo-completo.svg|png` (símbolo + “BONITA” + “alimentos”), `simbolo-vermelho|verde|branco.svg|png` (ícone quadrado).

- **Versão principal:** vertical (símbolo acima do nome), sobre **branco ou creme**.
- **Símbolo isolado** (favicon, avatar, selo, botão): versões vermelha, verde ou branca sobre o fundo correspondente. Use o símbolo sozinho abaixo de ~64 px de largura.
- **Área de respeito:** margem livre mínima igual à **altura da letra “B”** em todos os lados.
- **Largura mínima** do logo completo: 120 px (tela) / 25 mm (impresso).
- **Fundos:** não aplicar o logo completo sobre fotos ou fundos coloridos (as áreas brancas do desenho ficam estranhas). Em fundo colorido, usar a versão de símbolo em tile.
- **Proibido:** esticar, girar, recolorir, trocar a fonte, adicionar sombra, contorno ou efeitos.
- **Pendente:** pedir ao designer o **arquivo vetorial original (CDR/AI)**. Os SVG/PNG deste kit foram recortados do PDF do manual.

## 3. Paleta

Tokens em `assets/brand/tokens.css` (fonte da verdade).

| Token                                       | Hex               | Origem            | Uso                                                                |
| ------------------------------------------- | ----------------- | ----------------- | ------------------------------------------------------------------ |
| `--bonita-green-700`                        | #427802           | **logo**          | Cor principal da marca; títulos de destaque, links, botão primário |
| `--bonita-green-300`                        | #99CC66           | **logo**          | Realces, selos, fundos de destaque (nunca texto sobre branco)      |
| `--bonita-red-600`                          | #F3040A           | **logo**          | Gráficos, ícones, faixas com texto **grande** branco               |
| `--bonita-gray-700`                         | #4D4D4D           | **logo**          | Texto secundário (“alimentos”)                                     |
| `--bonita-green-900`                        | #1F3D00           | derivada          | Títulos, rodapé, fundos escuros                                    |
| `--bonita-green-100`                        | #EAF4DC           | derivada          | Fundos suaves e estados                                            |
| `--bonita-red-700`                          | #C40008           | derivada          | Botões e textos vermelhos sobre claro (passa AA)                   |
| `--bonita-cream-100`                        | #FAF0E6           | rótulos           | Fundo geral da página e dos cartões                                |
| `--bonita-ink`                              | #1B1B1B           | derivada          | Texto principal                                                    |
| `--bonita-orange-500` / `--bonita-teal-500` | #F0783C / #0F9B72 | catálogo (parede) | **Só decorativas** (padrão geométrico)                             |

**Proporção de uso:** ~60% creme/branco · 20% verde (700/900) · 10% vermelho (acentos) · 10% decorativas (padrão).

### Contrastes verificados (WCAG 2.2; AA exige 4,5:1 para texto normal e 3:1 para texto grande ≥ 24 px ou ≥ 18,66 px em negrito)

| Par (texto / fundo)               | Cores             | Razão   | Resultado                      |
| --------------------------------- | ----------------- | ------- | ------------------------------ |
| Texto principal sobre branco      | #1B1B1B / #FFFFFF | 17.22:1 | AA texto normal                |
| Texto principal sobre creme       | #1B1B1B / #FAF0E6 | 15.31:1 | AA texto normal                |
| Verde da marca sobre branco       | #427802 / #FFFFFF | 5.36:1  | AA texto normal                |
| Verde da marca sobre creme        | #427802 / #FAF0E6 | 4.76:1  | AA texto normal                |
| Verde da marca sobre verde suave  | #427802 / #EAF4DC | 4.71:1  | AA texto normal                |
| Verde escuro sobre creme          | #1F3D00 / #FAF0E6 | 10.82:1 | AA texto normal                |
| Branco sobre verde da marca       | #FFFFFF / #427802 | 5.36:1  | AA texto normal                |
| Branco sobre verde escuro         | #FFFFFF / #1F3D00 | 12.17:1 | AA texto normal                |
| Vermelho da marca sobre branco    | #F3040A / #FFFFFF | 4.35:1  | só texto grande/ícones (≥ 3:1) |
| Branco sobre vermelho da marca    | #FFFFFF / #F3040A | 4.35:1  | só texto grande/ícones (≥ 3:1) |
| Vermelho UI sobre branco          | #C40008 / #FFFFFF | 6.27:1  | AA texto normal                |
| Vermelho UI sobre creme           | #C40008 / #FAF0E6 | 5.57:1  | AA texto normal                |
| Branco sobre vermelho UI          | #FFFFFF / #C40008 | 6.27:1  | AA texto normal                |
| Verde-claro sobre branco          | #99CC66 / #FFFFFF | 1.88:1  | **NÃO usar para texto**        |
| Texto principal sobre verde-claro | #1B1B1B / #99CC66 | 9.17:1  | AA texto normal                |
| Verde escuro sobre verde-claro    | #1F3D00 / #99CC66 | 6.48:1  | AA texto normal                |
| Cinza 700 sobre branco            | #4D4D4D / #FFFFFF | 8.45:1  | AA texto normal                |
| Cinza 500 sobre branco            | #666666 / #FFFFFF | 5.74:1  | AA texto normal                |

**Regras que decorrem da tabela:**

- **Nunca** usar o vermelho da marca (#F3040A) para texto pequeno (4,35:1) nem o verde-claro (#99CC66) como texto sobre branco (1,88:1).
- Botão primário: **verde-700 com texto branco** (5,36:1). Botão de destaque/alerta: **vermelho-700 com texto branco** (6,27:1).
- Texto sobre verde-claro: usar **verde-900** ou **ink**.

## 4. Tipografia

O manual usa **Alegreya Sans (ExtraBold)**, **Linotte (Bold)** e **Charming Sixties** (decorativa). Para a web:

- **Títulos:** **Alegreya Sans** 800/700 (Google Fonts, licença livre) — mesma família do logotipo.
- **Corpo e interface:** **Nunito** 400/600/700 (livre), próxima da Linotte (comercial).
- Carregar com `next/font` (self-host), no máximo **2 famílias e 4 pesos**.
- Escala (mobile → desktop): H1 36→56 px · H2 28→40 · H3 22→28 · corpo 16–18 · legenda 14. Entrelinha 1,5 no corpo, 1,15 nos títulos. Não usar a fonte decorativa em textos.

## 5. Padrão gráfico

Os **triângulos coloridos da parede da loja** (vermelho, laranja, verde-azulado e linhas brancas) são o elemento mais reconhecível da marca depois do logo. Arquivo: `assets/brand/pattern.svg`.

- Usar como **divisor de seções**, faixa de fundo (baixa opacidade) e moldura de selos; **nunca atrás de texto corrido**.
- Tamanho do ladrilho: 120–240 px. Máximo de **um** uso grande por tela.

## 6. Componentes (padrões visuais)

- **Cartão de produto:** fundo branco, borda sutil, raio 16 px, foto no topo (proporção 4:5), nome (H3), marca em etiqueta (quando não for Bonita), medida em cinza-700, botão “Adicionar à lista”.
- **Botões:** altura ≥ 44 px, raio pílula; primário verde-700; secundário contorno verde-700; foco com anel de 3 px (verde-900 sobre claro).
- **Etiquetas (chips):** categoria, marca (“Jumirim”), status. Fundo verde-100 e texto verde-900.
- **Ícones:** traço simples e arredondado (lucide-react); nunca emojis como ícones.
- **Seção:** alternar creme e branco; título centralizado ou à esquerda, com um traço curto vermelho-600 abaixo.

## 7. Fotografia

- **Hoje:** fotos do catálogo (provisórias): produto com a parede colorida ao fundo. Ok para o primeiro lançamento.
- **Meta:** sessão nova com **luz natural**, **fundo neutro** (branco/creme) para o catálogo, e fotos “ambiente” (petisco servido, mesa, balcão) para a landing. Produto de frente com o rótulo legível, 4:5, mínimo 1200 px de lado maior. Mesma luz e enquadramento em toda a linha.
- Nunca usar banco de imagens de comida que não seja do produto.

## 8. Tom de voz

Simples, caloroso e direto; frases curtas; segunda pessoa (“você”). Sem superlativos (“o melhor”), sem promessas que não possamos provar (“100% natural”, “qualidade garantida”).

- ✔ “Amendoim crocante em oito sabores.” · “Monte sua lista e peça o orçamento pelo WhatsApp.”
- ✘ “O melhor amendoim do Brasil!” · “100% natural.”

**Propostas de título (aprovar com o Neto):**

1. “Amendoim crocante, conservas e petiscos. Monte sua lista e peça o orçamento.”
2. “Sabor de petisco de bar, no tamanho certo para o seu negócio.”
3. “Da pimenta ao amendoim: o tempero que sua casa pede.”

## 9. Aplicação em canais

Os mesmos tokens valem para rótulos, catálogo em PDF e Instagram. O catálogo atual tem erros que a identidade deve corrigir: “**Qualidads** garantida!” (erro de digitação), títulos em três fontes diferentes, laranja e marrom sem regra, fundos com cores brigando. Padronizar: títulos em Alegreya Sans verde-900, destaques em vermelho-700, fundo creme.
