# 02 — Catálogo e produtos

Fonte única: **`data/products.json`** (27 itens: 19 ativos, 8 "a confirmar"). Preços e pesos vêm de `assets/originais/tabela-precos-bonita.xlsx` (atualizada em out/2026); fotos vêm do catálogo em PDF; ingredientes e informação nutricional vêm dos rótulos 18×9.

## Categorias

| Id          | Nome                  | Itens ativos                                                                                                 |
| ----------- | --------------------- | ------------------------------------------------------------------------------------------------------------ |
| `amendoim`  | Amendoim crocante     | 8 sabores (pimenta, cebola e salsa, tradicional, bacon, churrasco, caramelizado, com pele, sem pele), 2,1 kg |
| `conservas` | Conservas a vinagrete | batata, cebola, jiló, ovos caipira, ovos de codorna (em baldes/potes de 2,6 a 4,1 kg líquido)                |
| `petiscos`  | Petiscos a vinagrete  | linguiça calabresa e salsicha (1,3 kg e porção de 280 g)                                                     |
| `ovos`      | Ovos in natura        | ovos caipira: dúzia e placa com 30                                                                           |

## Campos do produto

`id/slug` · `nome` · `categoria` · `marca` (`Bonita`, `Jumirim`, `confirmar`) · `sabor` · `descricao_curta` · `unidade_venda` · `quantidade_texto` · `peso_liquido_g` · `peso_drenado_g` · `unidades` · `preco_centavos` · `exibir_preco` · `imagem` · `destaque` · `ordem` · `status` (`ativo`, `confirmar`, `inativo`) · `ingredientes` · `alergicos` · `informacao_nutricional` · `conservacao` · `observacoes_internas`.
`observacoes_internas` **nunca** vai para a tela, para a mensagem nem para o e-mail.

## Regras de exibição

1. Só `status = "ativo"` aparece. `confirmar` fica oculto até o cliente validar.
2. **Preços:** não exibir por padrão (`NEXT_PUBLIC_SHOW_PRICES=false`). O fluxo é "pedir orçamento". Se o cliente decidir exibir: mostrar o valor **por embalagem**, com a nota "valores sujeitos a alteração sem aviso prévio", e **nunca** calcular total/desconto/frete no site.
3. **Marca Jumirim** (linguiça e salsicha): mostrar a etiqueta "Marca Jumirim" no cartão e nos detalhes. Não apresentar como produção própria nem usar “Indústria Brasileira” do rótulo da Bonita para esses itens. Confirmar se é revenda.
4. **Produtos sem foto** (porções de 280 g, ovos in natura): usar um **placeholder da marca** (símbolo sobre fundo creme), nunca foto de outro produto.
5. **Peso:** exibir `quantidade_texto`; em conservas, “líquido · drenado”. Não converter nem arredondar.
6. **Ingredientes e informação nutricional:** exibir **exatamente** como no rótulo e **somente se o dado existir**. Os campos de alergênicos estão **vazios**: não preencher por conta própria.
7. **Ordenação:** por `ordem`; destaques (`destaque: true`) aparecem primeiro na seção de destaques da landing.

## Alegações e linguagem (não publicar sem respaldo)

- **“Qualidade garantida”** (catálogo): é uma promessa; defina com o cliente o que ela significa (troca? devolução?) ou troque por algo verificável.
- **“100% natural”** (rótulo de conservas) e **“100% crocante e saboroso”** (amendoim): o amendoim lista **corante artificial tartrazina e glutamato monossódico** nos ingredientes; **não** use “natural” para ele. Para conservas, só repita a alegação se o cliente confirmar que está de acordo com a rotulagem aprovada.
- **“Alto em gordura saturada”**: o rótulo do amendoim traz o selo frontal; se exibir informação nutricional, **mantenha o selo**.
- Não prometer prazo de validade, benefícios de saúde nem origem sem dado do cliente.

## Pendências de dados (resumo; detalhe em `docs/08`)

1. **Ingredientes das conservas:** a lista do rótulo traz só os temperos e não cita batata, cebola, jiló, ovos ou linguiça. Corrigir antes de publicar.
2. **Peso do amendoim:** rótulo indica 200 porções de 25 g (≈ 5 kg); tabela diz 2,1 kg.
3. **Alergênicos:** o texto extraído dos rótulos não mostra a declaração. Conferir no rótulo impresso (amendoim, trigo/glúten e outros).
4. **Rótulo único do amendoim:** mesma lista de ingredientes e tabela para todos os sabores. Confirmar se há variação (por exemplo, queijo, mostarda e mel).
5. **Itens "a confirmar":** biribiri, maxixe, linguiça defumada (ao molho e à vinagrete), amendoim japonês, queijo, mostarda e mel, sem pele c/ alho.
6. **Fotos novas** em fundo neutro para todos os itens; fotos faltantes: porções 280 g e ovos in natura.
7. **Unidade de venda:** catálogo antigo falava em "3,6 L"; a tabela usa kg. Padronizar.

## Como atualizar o catálogo

Edite `data/products.json` (ou reimporte a planilha: tarefa `B13` do backlog gera um script `pnpm products:import` que lê a planilha e atualiza preços e pesos, sem tocar em textos e fotos). Rode `pnpm products:check` (valida o schema, imagens existentes e ids únicos) antes de publicar.
