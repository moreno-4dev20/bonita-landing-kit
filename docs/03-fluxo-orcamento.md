# 03 — Fluxo de orçamento (carrinho → WhatsApp + e-mail)

## Jornada

1. **Descobrir:** categorias → cartões de produto → detalhes.
2. **Adicionar à lista** (cartão ou detalhes): contador no cabeçalho atualiza; feedback acessível ("Batata a vinagrete adicionada. 3 itens na lista.").
3. **Minha lista** (gaveta no desktop; tela cheia no celular): alterar quantidade (1–99), remover, limpar, ver resumo por categoria.
4. **Finalizar** → formulário curto → **Enviar orçamento**.
5. **Resultado:** o WhatsApp abre com a mensagem pronta; um e-mail segue para a Bonita (e cópia ao cliente, se pedido). A tela mostra a **referência** (ex.: `ORC-20261204-K3F9`) e um botão "Abrir WhatsApp de novo" caso ele não tenha aberto.

## Formulário

| Campo                 | Regra                                                                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Nome \*               | 2–80 caracteres                                                                                                                              |
| WhatsApp \*           | telefone brasileiro com DDD (10 ou 11 dígitos); normalizar para dígitos                                                                      |
| Cidade / bairro \*    | 2–80 caracteres                                                                                                                              |
| Tipo de cliente       | opcional: Bar/restaurante, Mercado/revenda, Consumidor final, Outro                                                                          |
| E-mail                | opcional; se preenchido e marcado "quero uma cópia", envia cópia                                                                             |
| Observações           | opcional; até 500 caracteres                                                                                                                 |
| Consentimento \*      | "Concordo em enviar estes dados à Bonita Alimentos para receber o orçamento. Eles serão usados apenas para isso." + link para `/privacidade` |
| Campo-isca (honeypot) | invisível; se preenchido, a requisição é descartada                                                                                          |

## Referência do pedido

`ORC-AAAAMMDD-XXXX` (data local + 4 caracteres base-36 aleatórios). Gerada no cliente **e** reconfirmada/sobrescrita pelo servidor se houver colisão. **A mesma referência aparece no WhatsApp e no e-mail.** Não há banco de dados.

## Mensagem do WhatsApp (modelo)

```
Olá, Bonita Alimentos! Quero um orçamento.

*Pedido ORC-20261204-K3F9*
Nome: Maria Souza
Cidade/bairro: Salvador - Pituba
Tipo de cliente: Bar/restaurante

*Itens (3):*
• 2× Amendoim crocante — Pimenta (2,1 kg)
• 1× Batata a vinagrete (3,8 kg líq. · 3,1 kg dren.)
• 4× Salsicha a vinagrete (1,3 kg) — marca Jumirim

Observações: entrega na sexta, se possível.

Enviado pelo site da Bonita.
```

Regras:

- Link `https://wa.me/<NUMERO>?text=<texto codificado>` (use `encodeURIComponent`). Número em `NEXT_PUBLIC_WHATSAPP_NUMBER` (`5571986125301`).
- **Limite de tamanho:** manter o texto **≤ ~1.800 caracteres**. Se passar, **agrupar por categoria** ("Amendoim: Pimenta ×2, Bacon ×1") e, ainda assim excedendo, orientar a dividir em dois pedidos.
- **Não** incluir preços, totais ou promessas de prazo. Texto 100% gerado a partir de `products.json` + dados do formulário.
- Itens com marca diferente de Bonita levam "— marca X".
- Telefone do cliente aparece só se ele preencheu (ele já está falando pelo WhatsApp dele).

## E-mail (para a Bonita)

- **Assunto:** `Orçamento ORC-20261204-K3F9 — Maria Souza (Salvador)`.
- **Corpo (texto e HTML):** referência, dados do cliente (com link `wa.me` para responder), tabela de itens (nome, medida, quantidade), observações, data/hora, origem (URL). Reply-To = e-mail do cliente, se houver.
- **Cópia ao cliente (opcional):** mesmo conteúdo, com texto "Recebemos seu pedido de orçamento. Responderemos pelo WhatsApp." — **sem prometer prazo**.
- Todo texto vindo do cliente é **escapado** (sem HTML). Remetente em domínio verificado.

## Rota de API `POST /api/orcamento`

Entrada:

```json
{
  "ref": "ORC-...",
  "nome": "",
  "whatsapp": "",
  "cidade": "",
  "tipoCliente": "",
  "email": "",
  "copiaParaMim": false,
  "observacoes": "",
  "itens": [{ "id": "batata-vinagrete", "qtd": 1 }],
  "consentimento": true,
  "website": ""
}
```

Servidor:

1. Valida com Zod (tamanhos, tipos, telefone, e-mail, **máx. 40 itens distintos, qtd 1–99**, payload ≤ 20 KB).
2. **Descarta** se `website` (honeypot) vier preenchido (responde 200 sem enviar).
3. **Remonta os itens a partir de `products.json`** (ignora nome/preço enviados; rejeita ids desconhecidos ou não ativos).
4. Aplica **limite de requisições** por IP (ex.: 5 em 10 min) e, se necessário, desafio anti-bot sem cookies de rastreamento (ex.: Turnstile) — decidir em ADR.
5. Envia o e-mail (Resend ou SMTP) e responde `{ ok: true, ref }`; em falha, `{ ok: false, code }` **sem** detalhes internos.
6. **Não persiste** dados pessoais e **não os escreve em log**.

## Ordem das ações no clique (importante)

Navegadores bloqueiam janelas abertas **depois** de `await`. Portanto, no clique de **Enviar**:

1. validar o formulário (síncrono);
2. disparar `fetch('/api/orcamento', { keepalive: true })` **sem aguardar**;
3. **na mesma execução síncrona**, abrir o WhatsApp (`window.open` ou `location.href`);
4. mostrar a tela de confirmação; se o e-mail falhar, mostrar "O WhatsApp foi aberto. Não conseguimos enviar o e-mail; se precisar, use este link (`mailto:`)" com o pedido preenchido.
   O WhatsApp é o **canal principal**; o e-mail é registro/redundância.

## Carrinho (estado)

- Biblioteca de estado simples (Zustand ou Context) com persistência em `localStorage` na chave `bonita:lista:v1` (versão no nome).
- Guardar só `{ id, qtd }`. Ao carregar, **sanear**: remover ids desconhecidos/inativos, limitar qtd 1–99, máximo de 40 itens.
- Operações: `add`, `setQty`, `remove`, `clear`. Selectors derivados para contagem e resumo.
- **Limpar a lista após envio bem-sucedido**, com opção de desfazer por alguns segundos.
- Falha de `localStorage` (modo privado): funcionar em memória.

## LGPD

Dados mínimos, consentimento explícito, finalidade única, **sem armazenamento no servidor**, sem terceiros além do provedor de e-mail. Página `/privacidade` curta (controlador: Bonita Alimentos, CNPJ, contato; dados; finalidade; retenção = enquanto durar a negociação, na caixa de e-mail da empresa; direitos do titular). **Texto final a ser revisado por quem responde juridicamente pela empresa.**

## Casos de borda a cobrir em testes

Lista vazia (botão desativado) · produto removido do catálogo após salvo no navegador · quantidade inválida · telefone inválido · e-mail inválido com "quero cópia" · mensagem acima do limite · caracteres especiais e emojis em nome/observações · duas abas abertas (sincronizar lista) · falha de rede no envio de e-mail · WhatsApp bloqueado (popup) · honeypot preenchido · reenvio duplicado (mesma `ref` → idempotência simples por `ref` no e-mail).
