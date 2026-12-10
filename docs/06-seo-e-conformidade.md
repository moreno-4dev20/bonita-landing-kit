# 06 — SEO, conformidade e medição

## SEO

- `title`: "Bonita Alimentos — Amendoim crocante, conservas e petiscos" · `description` (~155): "Amendoim crocante em vários sabores, conservas a vinagrete e petiscos. Monte sua lista e peça um orçamento pelo WhatsApp." (**aprovar**).
- Uma página por produto (`/produtos/[slug]`) com `title`/`description` próprios, `canonical`, Open Graph e Twitter com **imagem real**, `sitemap.xml`, `robots.txt`.
- **JSON-LD:** `Organization` (nome, logo, contato, `sameAs` com Instagram) e `Product` (nome, imagem, descrição, `brand`). **`offers` somente se os preços estiverem habilitados.** **Nunca** `aggregateRating`/`review`.
- URLs limpas, textos alternativos, títulos hierárquicos, links internos entre categorias.
- Perfil da Empresa no Google (se a Bonita tiver ponto de venda/endereço): orientar o cliente; sem garantia de posicionamento.

## Rotulagem e alegações (alertas, não é parecer jurídico)

- Informações de produto (ingredientes, nutrição, alergênicos, validade, conservação) são **regulamentadas**; exibir **somente** o que consta no rótulo aprovado, **sem reescrever**. Se faltar, **omitir** e registrar em `docs/08`.
- **Alergênicos:** a declaração precisa estar correta; o texto extraído dos rótulos não a mostra. Conferir antes de publicar.
- **Alegações** ("100% natural", "qualidade garantida", "100% crocante") só com respaldo. Publicidade enganosa é vedada pelo Código de Defesa do Consumidor.
- **Marca de terceiros (Jumirim):** exibir como marca do fabricante, sem sugerir produção própria.
- O texto final de rótulo e de alegações deve ser **validado por quem responde tecnicamente pela empresa**.

## LGPD

Finalidade única (receber orçamento), dados mínimos, consentimento explícito, sem armazenamento no servidor, sem cookies de rastreamento, política de privacidade clara, canal para o titular. Detalhes: `docs/03` e `docs/kb/07-privacidade-lgpd-analytics.md`.

## Medição (sem dados pessoais)

Eventos: `product_view` {id}, `add_to_quote` {id, categoria}, `remove_from_quote`, `quote_open`, `quote_submit` {itens, sucesso}, `whatsapp_open`, `email_result` {ok}. Nunca enviar nome, telefone, e-mail ou texto livre. Painel simples de funil (visualizações → adições → envios).
