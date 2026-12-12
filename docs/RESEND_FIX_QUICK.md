# 🔧 FIX RÁPIDO - Resend Email Não Funciona

## Situação Atual
- ❌ Domínio: `console.resend.com` (Failed)
- ✓ API Keys: 2 configuradas (uma já em uso)
- ❌ Emails: Não estão sendo enviados

## Solução

### Opção 1: Usar Email de Teste (SEM domínio custom)
**Mais rápido - funciona em 2 minutos**

1. **No Resend**:
   - Vá para **Domains** (ou Settings > Domains)
   - **Delete** o domínio `console.resend.com`
   - Volte para **API Keys** e copie uma chave válida

2. **No Vercel** (painel do projeto bonita-landing-kit):
   - Settings → Environment Variables → Production
   - Atualize:
     ```
     RESEND_API_KEY = re_... (a chave válida que tem)
     QUOTE_TO_EMAIL = seu-email-pessoal@gmail.com (ou seu email)
     QUOTE_FROM_EMAIL = onboarding@resend.dev (email de teste padrão do Resend)
     ```

3. **Deploy**:
   ```bash
   vercel --prod
   ```

4. **Teste**: Faça um pedido no site
   - Email deve chegar em segundos
   - Se funcionar, passe para Opção 2 para usar seu próprio domínio

---

### Opção 2: Usar Seu Próprio Domínio (alimentosbonita.com.br)
**Mais profissional - mas precisa de DNS**

1. **No Resend**:
   - Delete `console.resend.com`
   - Clique em **Add Domain**
   - Digite: `alimentosbonita.com.br` (ou seu domínio)
   - Resend dará 3 registros DNS para adicionar:
     ```
     CNAME: default._domainkey.alimentosbonita.com.br → ...
     CNAME: bounce._domainkey.alimentosbonita.com.br → ...
     MX: ...
     ```

2. **Configure DNS** (onde você registrou o domínio):
   - Adicione os 3 registros CNAME + MX que Resend deu
   - Aguarde 15-30 min para propagar

3. **No Vercel**:
   - Settings → Environment Variables → Production
   - Atualize:
     ```
     RESEND_API_KEY = re_... (a chave válida)
     QUOTE_TO_EMAIL = seu-email@alimentosbonita.com.br
     QUOTE_FROM_EMAIL = orcamentos@alimentosbonita.com.br
     ```

4. **Deploy**:
   ```bash
   vercel --prod
   ```

5. **Teste**: Faça um pedido no site
   - Email deve chegar em segundos

---

## ⚡ Recomendação IMEDIATA

**Use Opção 1 agora** (2 minutos) para testar e garantir que funciona:

```bash
# No seu terminal:
vercel env add QUOTE_FROM_EMAIL
# Cole: onboarding@resend.dev

vercel env add RESEND_API_KEY
# Cole a chave que você já tem (re_...)

vercel env add QUOTE_TO_EMAIL
# Cole seu email pessoal (ex: seu-email@gmail.com)

# Deploy
vercel --prod

# Teste em: https://alimentosbonita.vercel.app
```

---

## ✅ Se Funcionar com Opção 1

Depois que confirmar que os emails chegam, faça **Opção 2** com seu domínio para email profissional.

## ❌ Se NÃO Funcionar

Verifique:
1. API Key está completa? (começa com `re_`)
2. Rodou `vercel --prod` depois de adicionar as variáveis?
3. Aguardou ~30s após deploy
4. Verifique logs: `vercel logs alimentosbonita.vercel.app --tail`
   - Procure por: `[Resend] Sending company email`
   - Se ver erro: copie a mensagem e compartilhe

---

## 📞 Suporte

Se tiver dúvida:
- Resend Docs: https://resend.com/docs
- Resend Discord: https://discord.gg/resend
- Seus logs: `vercel logs alimentosbonita.vercel.app --tail --follow`
