# 08 — Decisões pendentes e suposições

> O agente registra aqui **toda suposição** e toda dúvida. O Pedro leva ao Neto. Enquanto não houver resposta, vale o **padrão adotado**.

## Bloqueantes para publicar

| #   | Pergunta                                                                           | Padrão adotado                  | Status |
| --- | ---------------------------------------------------------------------------------- | ------------------------------- | ------ |
| D1  | **Exibir preços** no site?                                                         | Não exibir (fluxo de orçamento) | Aberto |
| D2  | **E-mail que receberá os orçamentos** e domínio do remetente                       | `QUOTE_TO_EMAIL` a definir      | Aberto |
| D3  | **Linguiça e salsicha são Jumirim:** é revenda? Podemos exibir a marca?            | Exibir "Marca Jumirim"          | Aberto |
| D4  | **Alergênicos** de cada produto (amendoim, trigo/glúten e outros)                  | Não exibir até confirmar        | Aberto |
| D5  | **Ingredientes das conservas:** o rótulo não cita o item principal. Texto correto? | Exibir só após correção         | Aberto |
| D6  | **Peso do amendoim:** 2,1 kg (tabela) × 200 porções de 25 g (≈ 5 kg, rótulo)       | Usar 2,1 kg da tabela           | Aberto |
| D7  | **Alegações:** "Qualidade garantida", "100% natural", "100% crocante"              | Não usar                        | Aberto |

## Importantes

| #   | Pergunta                                                                                                                                                | Padrão adotado                    | Status              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------- |
| D8  | Perfil do comprador (bar, revenda, consumidor final) e **pedido mínimo**                                                                                | Texto neutro, sem mínimo          | Aberto              |
| D9  | **Região de entrega**, prazo e condições de pagamento                                                                                                   | Não informar no site              | Aberto              |
| D10 | Itens que aparecem nos rótulos e **não estão na tabela** (biribiri, maxixe, linguiça defumada, amendoim japonês/queijo/mostarda e mel/sem pele c/ alho) | Ocultos                           | Aberto              |
| D11 | **Fotos novas** em fundo neutro; fotos faltantes (280 g, ovos in natura)                                                                                | Usar as do catálogo + placeholder | Aberto              |
| D12 | Descrições curtas, conservação e validade de cada produto                                                                                               | Omitir                            | Aberto              |
| D13 | Endereço, horário de atendimento, ponto de venda                                                                                                        | Omitir                            | Aberto              |
| D14 | Número do WhatsApp (os rótulos mostram `7198612.5301`; catálogo `71 98612-5301`)                                                                        | `5571986125301`                   | Confirmar           |
| D15 | Domínio do site e titular do cadastro                                                                                                                   | A definir                         | Aberto              |
| D16 | Aprovação da **paleta derivada** (verde-900, vermelho-700, creme) e do **título** da página                                                             | Usar as propostas de `docs/01`    | Aberto              |
| D17 | Arquivo **vetorial original** do logo (CDR/AI)                                                                                                          | Usar SVG/PNG recortados do PDF    | Aberto              |
| D18 | Erro no catálogo: "Qualidads garantida"                                                                                                                 | Não reutilizar                    | Informar ao cliente |

## Técnicas (decide: Pedro)

| #   | Decisão                           | Padrão                      | Status |
| --- | --------------------------------- | --------------------------- | ------ |
| T1  | Hospedagem com funções serverless | Vercel/Netlify/Cloudflare   | Aberto |
| T2  | Provedor de e-mail                | Resend (domínio verificado) | Aberto |
| T3  | Anti-bot além do honeypot         | Só se houver abuso          | Aberto |
| T4  | Ferramenta de medição             | Sem cookies de rastreamento | Aberto |
| T5  | Estado da lista                   | Zustand                     | Aberto |

## Suposições registradas pelo agente

> Formato: `AAAA-MM-DD · Tarefa · Suposição · Alternativa · Impacto`

- `2026-12-10 · B05 · Produtos com marca "confirmar" (porções 280 g) não exibem etiqueta de marca na UI até confirmação · Exibir "[CONFIRMAR]" na tela · Evita expor texto interno ao cliente; fácil de ajustar em src/lib/catalog.ts`
- `2026-12-10 · B05 · Catálogo completo servido na rota estática /catalogo com filtro ?categoria= no cliente, mantendo a landing (/) com cartões de categoria · Embutir o catálogo inteiro na landing (/) · Mantém SSG e carregamento leve; pode ser embutido na landing depois se desejado`
- `2026-12-10 · B05 · Botão "Adicionar à lista" no cartão aceita callback opcional (sem ação até B07/B08) · Desabilitar o botão até B07 · Mantém layout e acessibilidade prontos para conectar ao estado da lista em B07/B08`
