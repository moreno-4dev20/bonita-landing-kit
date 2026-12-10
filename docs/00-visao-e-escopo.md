# 00 — Visão e escopo

## Objetivo

Dar à Bonita Alimentos uma **vitrine online que converte visitas em pedidos de orçamento**. O visitante conhece os produtos, escolhe o que quer, monta uma lista e envia por **WhatsApp e e-mail** com um clique, sem precisar digitar o pedido do zero.

## Quem usa

- **Comprador:** dono de bar, restaurante, mercadinho, revenda ou consumidor que compra em quantidade. (Os tamanhos da tabela — baldes de 3,7 a 4,1 kg, amendoim de 2,1 kg — indicam venda por embalagem grande. **Confirmar o perfil com o Neto.**)
- **Equipe comercial (Neto):** recebe o orçamento no WhatsApp e no e-mail, já com itens e quantidades.

## Escopo (dentro)

1. **Landing page** institucional enxuta (identidade da marca, categorias, como funciona, contato).
2. **Catálogo online:** 4 categorias, cartões de produto com foto, nome, marca, peso/medida e botão **Adicionar à lista**; página/quadro de detalhes (ingredientes, informação nutricional quando houver, embalagem).
3. **Lista de orçamento (carrinho):** adicionar, alterar quantidade, remover, limpar; persiste no navegador.
4. **Finalizar:** formulário curto (nome, WhatsApp, cidade, e-mail opcional, observações) → gera **referência do pedido**, abre o **WhatsApp com a mensagem pronta** e envia um **e-mail** para a Bonita (e cópia ao cliente, se ele informar e-mail e pedir).
5. **Identidade visual estruturada:** tokens, componentes, padrão, tom de voz.
6. **Medição** sem cookies de rastreamento (funil: ver produto → adicionar → finalizar → enviar).
7. **SEO básico**, páginas `/privacidade` e `/produtos/[slug]`.

## Fora do escopo

Pagamento online, cálculo de frete, estoque em tempo real, contas de usuário, painel administrativo, histórico de pedidos, integração com ERP/NF-e, múltiplos idiomas, blog, marketplace, chat. (Atualização de produtos e preços é feita editando `data/products.json`.)

## Critérios de sucesso

- Do catálogo ao WhatsApp com a lista pronta em **menos de 1 minuto** no celular.
- Mensagem do WhatsApp legível e completa (itens, quantidades, dados do cliente, referência).
- E-mail chega à Bonita com a mesma referência da mensagem.
- Nenhuma informação inventada (preços, alegações, alergênicos, certificações).
- PageSpeed (celular) ≥ 85 e contraste AA em toda a interface.
