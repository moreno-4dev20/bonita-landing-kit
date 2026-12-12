# Variáveis de ambiente — Bonita Landing Kit

## 4 variáveis a configurar no Vercel

### 1️⃣ RESEND_API_KEY

**Status:** ⏳ Aguardando você gerar em https://console.resend.com/api-keys  
**Formato:** Começa com `re_`  
**Exemplo:** `re_12345abcdef...`

**Como gerar:**

1. Acesse: https://console.resend.com/api-keys
2. Clique: "Create API Key"
3. Nome: "Bonita Landing Kit"
4. Copie a chave
5. Envie para mim quando estiver pronto

---

### 2️⃣ QUOTE_TO_EMAIL

**Status:** ✅ Pronto  
**Valor:** `pedroniella@gmail.com`  
**Descrição:** Email onde chegam os orçamentos (caixa da Bonita)

---

### 3️⃣ QUOTE_FROM_EMAIL

**Status:** ✅ Pronto  
**Valor:** `pedroniella@gmail.com`  
**Descrição:** Email de remetente (mesmo de QUOTE_TO_EMAIL por enquanto)

---

### 4️⃣ NEXT_PUBLIC_SITE_URL

**Status:** ✅ Pronto  
**Valor:** `https://pimentabonita.vercel.app`  
**Descrição:** URL do site publicado (para metadados e SEO)

---

## Como adicionar no Vercel

Na tela de deploy do Vercel (passo 3 do import):

1. Clique em "Environment Variables"
2. Adicione cada uma:

   - Nome: `RESEND_API_KEY` → Valor: `re_...`
   - Nome: `QUOTE_TO_EMAIL` → Valor: `pedroniella@gmail.com`
   - Nome: `QUOTE_FROM_EMAIL` → Valor: `pedroniella@gmail.com`
   - Nome: `NEXT_PUBLIC_SITE_URL` → Valor: `https://pimentabonita.vercel.app`

3. Clique "Deploy"

---

## ⚠️ Importante

- **RESEND_API_KEY:** Nunca compartilhe publicamente. Guarde com segurança.
- **QUOTE_TO_EMAIL e QUOTE_FROM_EMAIL:** Podem ser o mesmo por enquanto.
- **NEXT_PUBLIC_SITE_URL:** Começa com `https://` (importante para metadados OG)

---

**Aguardando:** Cole a Resend API Key aqui quando gerar!
