# 08 — Decisões pendentes e suposições

> O agente registra aqui **toda suposição** e toda dúvida. O Pedro leva ao Neto. Enquanto não houver resposta, vale o **padrão adotado**.

## Bloqueantes para publicar

| #   | Pergunta                                                                           | Padrão adotado                                                    | Status                               |
| --- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------ |
| D1  | **Exibir preços** no site?                                                         | Não exibir (fluxo de orçamento)                                   | Aberto                               |
| D2  | **E-mail que receberá os orçamentos** e domínio do remetente                       | `pedroniella@gmail.com` (domínio remetente a definir)             | Parcial (e-mail definido)            |
| D3  | **Linguiça e salsicha são Jumirim:** é revenda? Podemos exibir a marca?            | Exibir "Marca Jumirim" (revenda autorizada, incl. 280 g)          | Confirmado                           |
| D4  | **Alergênicos** de cada produto (amendoim, trigo/glúten e outros)                  | Exibir comprovados (amendoim/trigo/ovo); omitir demais até rótulo | Parcial (confirmar traços/petiscos)  |
| D5  | **Ingredientes das conservas:** o rótulo não cita o item principal. Texto correto? | Item principal prefixado nos 5 itens de conserva                  | Confirmado (revisar rótulo impresso) |
| D6  | **Peso do amendoim:** 2,1 kg (tabela) × 200 porções de 25 g (≈ 5 kg, rótulo)       | Usar 2,1 kg da tabela                                             | Confirmado                           |
| D7  | **Alegações:** "Qualidade garantida", "100% natural", "100% crocante"              | Usar "Qualidade"; sem "100% natural" no amendoim                  | Confirmado                           |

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

| #   | Decisão                           | Padrão                      | Status     |
| --- | --------------------------------- | --------------------------- | ---------- |
| T1  | Hospedagem com funções serverless | Vercel/Netlify/Cloudflare   | Aberto     |
| T2  | Provedor de e-mail                | Resend (domínio verificado) | Aberto     |
| T3  | Anti-bot além do honeypot         | Só se houver abuso          | Aberto     |
| T4  | Ferramenta de medição             | Sem cookies de rastreamento | Aberto     |
| T5  | Estado da lista                   | Zustand                     | Confirmado |

## Suposições registradas pelo agente

> Formato: `AAAA-MM-DD · Tarefa · Suposição · Alternativa · Impacto`

- `2026-12-10 · B05 · Produtos com marca "confirmar" (porções 280 g) não exibem etiqueta de marca na UI até confirmação · Exibir "[CONFIRMAR]" na tela · Evita expor texto interno ao cliente; fácil de ajustar em src/lib/catalog.ts`
- `2026-12-10 · B05 · Catálogo completo servido na rota estática /catalogo com filtro ?categoria= no cliente, mantendo a landing (/) com cartões de categoria · Embutir o catálogo inteiro na landing (/) · Mantém SSG e carregamento leve; pode ser embutido na landing depois se desejado`
- `2026-12-10 · B05 · Botão "Adicionar à lista" no cartão aceita callback opcional (sem ação até B07/B08) · Desabilitar o botão até B07 · Mantém layout e acessibilidade prontos para conectar ao estado da lista em B07/B08`
- `2026-12-10 · B06 · Quadro rápido (ProductQuickViewModal) usa foco inicial no botão fechar, trap de Tab/Shift+Tab, Esc e retorno de foco ao gatilho, sem exibir produtos relacionados dentro do modal (mantidos na página /produtos/[slug]) · Exibir relacionados também no modal · Mantém o modal enxuto no celular e incentiva navegação para a página completa`
- `2026-12-10 · B06 · Rota /produtos/[slug] usa dynamicParams = false para retornar 404 em slugs inativos ou "confirmar" · Renderizar página de "produto indisponível" · Evita expor itens não confirmados em URLs públicas`
- `2026-12-10 · B06 · Metadados Open Graph/Twitter de /produtos/[slug] usam /symbol.svg como fallback quando imagem === null e ainda dependem de metadataBase (a configurar em B12 com NEXT_PUBLIC_SITE_URL) · Omitir imagem OG quando null · Garante prévia válida até chegarem as fotos faltantes`
- `2026-12-10 · B07 · Persistência da lista usa adaptador manual em localStorage ({ version: 1, items }) na chave bonita:lista:v1 em vez do middleware persist do Zustand · Usar zustand/middleware persist · Dá controle explícito de saneamento na carga, fallback em memória e sincronização entre abas`
- `2026-12-10 · B07 · setQty(id, 0) remove o item da lista e add() em lista com 40 itens distintos ignora novos IDs (permitindo incrementar itens já presentes até 99) · Lançar erro ou manter item com qtd 1 · Evita estados inválidos e mantém UX previsível para B08`
- `2026-12-10 · B08 · RootLayout carrega apenas campos públicos mínimos dos produtos ativos (QuoteCatalogProduct, sem observacoes_internas nem preco_centavos) para o QuoteProvider · Carregar catálogo via fetch em rota de API · Mantém SSG sem expor dados internos no HTML`
- `2026-12-10 · B08 · Botão "Continuar" na QuoteDrawer só é renderizado quando onContinue é fornecido (será conectado ao formulário na B10) · Renderizar botão desabilitado · Evita botão sem ação na interface antes da B10`
- `2026-12-10 · B08 · Banner de "Desfazer" após limpar a lista permanece visível por 8 segundos (ou até nova alteração na lista) · Manter indefinidamente ou usar toast separado · Dá tempo confortável para desfazer sem poluir a gaveta`
- `2026-12-10 · B09 · Mensagem do WhatsApp abrevia "líquido"/"drenado" para "líq."/"dren." (conforme modelo de docs/03) e inclui a linha "WhatsApp: (XX) ..." apenas quando o telefone é informado · Manter texto completo ou sempre omitir telefone · Mantém fidelidade ao modelo de docs/03 e economiza caracteres no limite de 1.800`
- `2026-12-10 · B09 · Data/hora do e-mail é formatada no fuso America/Bahia (sede do cliente) e aceita createdAt opcional para testes determinísticos · Usar UTC ou fuso do servidor · Evita variação de horário entre ambientes serverless`
- `2026-12-10 · B09 · Campo honeypot website no schema Zod não impõe limite curto de caracteres (payload total será limitado a 20 KB na rota de API em B11) · Limitar website a 200 caracteres no Zod · Permite que a rota de API descarte silenciosamente com HTTP 200 mesmo se um bot preencher texto longo no honeypot`
- `2026-12-10 · B10 · Formulário renderiza campo "Cópia para mim" apenas quando email não está vazio · Sempre exibir checkbox desabilitado até email ser preenchido · Mantém o formulário mais enxuto; já feito assim na implementação`
- `2026-12-10 · B10 · Submissão abre WhatsApp de forma síncrona, depois aguarda resposta do `/api/orcamento`com`keepalive` para garantir envio mesmo em abas/janelas fechando · Usar Promise.all para ambos em paralelo · A abertura do WhatsApp é uma chamada do usuário; esperar por ela garante que o navegador não a bloqueia enquanto a request está em voo`
- `2026-12-10 · B10 · Formulário em rota `/orcamento` é renderizado como Client Component (interatividade de validação em tempo real) · Renderizar como Server Component com Actions · Mantém estado local sem dependência de servidor durante preenchimento; mais simples que Actions para this UX`
- `2026-12-10 · B11 · Taxa de limitação implementada em memória (Map in-process, reseta no deploy) · Usar Redis ou cache externo · Em desenvolvimento funciona bem; em produção com múltiplas instâncias, usar Redis para state compartilhado`
- `2026-12-10 · B11 · E-mail não é de fato enviado (apenas construído e logado em development) · Integrar Resend ou SMTP · `buildEmail` retorna texto/HTML prontos; próximo passo é passar para Resend.send() com tratamento de erros`
- `2026-12-10 · B11 · Resposta de erro da API não inclui detalhes internos (códigos genéricos) · Incluir motivo específico por razões de debug · Mantém segurança; logar internamente em dev, não expor ao cliente`
