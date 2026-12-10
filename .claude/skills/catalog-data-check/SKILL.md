---
name: catalog-data-check
description: Confere data/products.json contra a planilha de preços (assets/originais/tabela-precos-bonita.xlsx), os rótulos (assets/originais/rotulos-18x9.pdf) e as fotos, apontando divergências de nome, peso, preço, marca, ingredientes e imagens. Use ao importar ou alterar produtos, antes de publicar e sempre que houver dúvida sobre os dados do catálogo.
---

# Conferência dos dados do catálogo (Bonita)

## Passos

1. **Leia** `docs/02-catalogo-e-produtos.md` e `docs/08-decisoes-pendentes.md`.
2. **Valide o JSON:** ids únicos; todos os `imagem` apontam para arquivos existentes; `status` ∈ {ativo, confirmar, inativo}; `marca` ∈ {Bonita, Jumirim, confirmar}; `preco_centavos` inteiro; `exibir_preco` falso por padrão. Use `pnpm products:check` se existir; se não, escreva uma verificação rápida e mostre a saída real.
3. **Compare com a planilha** (`extract-text` ou biblioteca de planilhas): para cada produto ativo, confira **nome, peso (líquido/drenado), unidade e preço**. Liste diferenças (ex.: 280 g sem confirmação de peso líquido/drenado).
4. **Compare com os rótulos:** ingredientes, informação nutricional, peso por porção, marca. Registre inconsistências **conhecidas** (ex.: lista de ingredientes das conservas não cita o item principal; amendoim com 200 porções de 25 g × 2,1 kg na tabela).
5. **Fotos:** produto ativo sem foto → placeholder da marca; foto que não corresponde ao produto (outro sabor/embalagem) → apontar.
6. **Itens fora da tabela** presentes nos rótulos (biribiri, maxixe, linguiça defumada, amendoim japonês/queijo/mostarda e mel/sem pele c/ alho) devem permanecer **ocultos** (`confirmar`).
7. **Relate**; **não altere** os dados sem aprovação.

## Formato do relatório

```
## Validação técnica do JSON (saída real)
## Divergências planilha × JSON — tabela: id | campo | planilha | JSON
## Divergências rótulo × JSON
## Fotos — faltando / incorretas
## Itens "confirmar" e o que falta para ativá-los
## Perguntas para o cliente (objetivas)
```

## Regras

- A **planilha é a fonte de preços e pesos**; os **rótulos** são a fonte de ingredientes/nutrição; o **cliente** decide o resto.
- Não preencher alergênicos, validade ou conservação por conta própria.
- `observacoes_internas` nunca vai para a interface, para a mensagem nem para o e-mail.
