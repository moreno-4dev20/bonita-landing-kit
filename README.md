# Bonita Alimentos — kit da landing page com catálogo e orçamento

Kit para construir, com o Claude Code, uma **landing page com catálogo online** da **Bonita Alimentos (Pimenta Bonita)**. O visitante vê os produtos com seus detalhes, monta uma **lista de orçamento** (carrinho) e, ao clicar em **Finalizar**, a seleção vira uma **mensagem de WhatsApp** e um **e-mail** pedindo orçamento. Não há pagamento nem pedido fechado no site.

O kit também **estrutura a identidade visual** a partir do logo e dos rótulos que já existem (paleta, tipografia, padrão geométrico, regras de uso e contrastes verificados).

## O que tem aqui

| Caminho                          | Conteúdo                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| `CLAUDE.md`                      | Instruções permanentes para o agente                                                  |
| `PROMPT_INICIAL.md`              | Prompts prontos para conduzir o trabalho                                              |
| `docs/00-visao-e-escopo.md`      | Objetivo, escopo, fora do escopo, critérios de sucesso                                |
| `docs/01-identidade-visual.md`   | Sistema de identidade: cores, tipografia, logo, padrão, fotos, tom de voz             |
| `docs/02-catalogo-e-produtos.md` | Estrutura do catálogo, dados, regras de conteúdo e pendências do cliente              |
| `docs/03-fluxo-orcamento.md`     | Carrinho → WhatsApp + e-mail (mensagens, API, validações, LGPD)                       |
| `docs/04-arquitetura.md`         | Stack, pastas, estado do carrinho, API, deploy                                        |
| `docs/05-ux-e-telas.md`          | Seções da página, catálogo, carrinho, acessibilidade                                  |
| `docs/06-seo-e-conformidade.md`  | SEO, rotulagem e alegações, LGPD, medição                                             |
| `docs/07-backlog.md`             | Tarefas em ordem, com critério de aceite                                              |
| `docs/08-decisoes-pendentes.md`  | O que perguntar ao Neto antes de publicar                                             |
| `docs/kb/`                       | **Base de conhecimento** (Clean Code adaptado e outras boas práticas web)             |
| `.claude/skills/`                | Skills do Claude Code que usam a base de conhecimento (revisão, auditoria)            |
| `data/products.json`             | Catálogo inicial (27 itens: 19 ativos, 8 a confirmar), gerado da tabela e dos rótulos |
| `assets/brand/`                  | Logo (SVG e PNG), símbolos, padrão geométrico, `tokens.css`                           |
| `assets/fotos/`                  | 15 fotos de produto extraídas do catálogo (provisórias)                               |
| `assets/originais/`              | Manual do logo, rótulos e tabela de preços originais                                  |

## Como começar

1. Crie o repositório e copie **todo o conteúdo** deste kit para a raiz.
2. Abra a pasta no Claude Code (ele lê o `CLAUDE.md` e as skills automaticamente).
3. Cole o **Prompt 0** de `PROMPT_INICIAL.md` (reconhecimento, sem código).
4. Responda ao agente e ao `docs/08-decisoes-pendentes.md`. Itens bloqueantes: **exibir ou não os preços**, **e-mail que receberá os orçamentos**, **marca Jumirim** (linguiça e salsicha) e **declaração de alergênicos**.
5. Execute o backlog **na ordem** (`docs/07-backlog.md`), uma tarefa por vez.

## Pontos de atenção encontrados nos arquivos do cliente

- **Fotos:** vêm do catálogo em PDF, com a parede colorida ao fundo. Servem como provisórias; o ideal é uma sessão nova em **fundo neutro**.
- **Marca Jumirim:** os potes de linguiça e salsicha a vinagrete são da marca **Jumirim**. Mostrar de forma transparente e confirmar se é revenda.
- **Rótulo de conservas:** a lista de ingredientes traz só os temperos e **não cita o item principal**.
- **Rótulo do amendoim:** indica 200 porções de 25 g (≈ 5 kg), mas a tabela diz **2,1 kg**.
- **Alegações:** “Qualidade garantida”, “100% natural” e “100% crocante” precisam de respaldo antes de ir ao site.
- **Itens fora da tabela:** biribiri, maxixe, linguiça defumada e amendoim japonês/queijo/mostarda e mel aparecem nos rótulos, mas não na tabela. Ficam ocultos até confirmação.

## Base de conhecimento reutilizável

`docs/kb/` e `.claude/skills/` (exceto `catalog-data-check`) servem para qualquer projeto web; podem ser copiados para outro repositório.
