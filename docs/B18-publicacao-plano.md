# B18 — Publicação (plano)

## Objetivo

Publicar o site em domínio próprio com:

- Domínio e DNS configurados (SPF/DKIM/DMARC para e-mail)
- Deploy automático em Vercel (ou Netlify)
- Variáveis de ambiente (Resend, emails)
- Teste real de ponta a ponta (pedido chega por WhatsApp + e-mail com mesma ref)

## Critério de aceite (do backlog)

Pedido real chega por WhatsApp e e-mail com a mesma referência.

## Decisões pendentes a resolver (D15, D2 parcial)

| Decisão                                       | Status     | Impacto                              | Próximo passo      |
| --------------------------------------------- | ---------- | ------------------------------------ | ------------------ |
| **D15** Domínio do site e titular do cadastro | ⚠️ Aberto  | Sem domínio, não dá publicar         | Confirmar com Neto |
| **D2** Domínio do remetente do e-mail         | ⚠️ Parcial | Resend precisa de domínio verificado | Confirmar domínio  |
| **T1** Hospedagem                             | ⚠️ Aberto  | Padrão: Vercel                       | Confirmar escolha  |
| **T2** Provedor de e-mail                     | ✅ Resend  | Já integrado em B11                  | Pronto             |

## Plano de execução

### Fase 1: Decisões (blocante)

- [ ] Confirmar domínio (D15) — ex: `pimentabonita.com.br`
- [ ] Confirmar provedor hospedagem (T1) — Vercel recommended
- [ ] Confirmar e-mail de remetente (D2) — ex: `orcamentos@pimentabonita.com.br`

### Fase 2: Configuração DNS e e-mail

- [ ] Registrar domínio em registrador (GoDaddy, Namecheap, etc.)
- [ ] Adicionar registros DNS:
  - `CNAME` para Vercel (apontar vercel.com)
  - `MX` para Resend (opcional, se usar e-mail próprio)
  - `SPF`, `DKIM`, `DMARC` para autenticação
- [ ] Verificar domínio em Resend (adicionar CNAME verificação)

### Fase 3: Deploy

- [ ] Criar conta Vercel e conectar repo GitHub
- [ ] Configurar environment variables:
  - `RESEND_API_KEY` (gerar em console.resend.com)
  - `QUOTE_TO_EMAIL` (destinatário: Neto)
  - `QUOTE_FROM_EMAIL` (remetente verificado)
  - `NEXT_PUBLIC_SITE_URL` (URL do site publicado)
- [ ] Deploy automático em main branch

### Fase 4: Teste real

- [ ] Teste completo de ponta a ponta:
  1. Navegar para site publicado
  2. Adicionar produtos à lista
  3. Preencher formulário com dados de teste
  4. Enviar orçamento
  5. ✅ WhatsApp abre com mensagem
  6. ✅ E-mail chega na caixa da Bonita (mesmo ref)
  7. ✅ E-mail de cópia chega (se solicitado)
- [ ] Verificar que rate limit funciona
- [ ] Testar honeypot (não deve enviar com website preenchido)
- [ ] Testar popup bloqueado (mostrar fallback mailto)

### Fase 5: Publicação

- [ ] Atualizar `docs/08-decisoes` com escolhas finais
- [ ] Marcar B18 como completa no backlog
- [ ] Preparar handoff para B19 (guia do cliente)

## Suposições

- Domínio será registrado num registrador padrão (GoDaddy, Namecheap, Registro.br)
- Vercel será usado como hospedagem (padrão para Next.js)
- Resend foi escolhido como provedor de e-mail (já integrado)
- E-mail de remetente será um subdomínio do domínio principal (ex: `orcamentos@pimentabonita.com.br`)

## Bloqueantes

🔴 **D15 e D2** não estão definidas. Sem domínio, sem e-mail, não dá publicar.

## Próximo: confirmar decisões com Pedro/Neto
