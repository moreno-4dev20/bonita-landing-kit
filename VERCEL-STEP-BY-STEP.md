# 🔧 Guia passo a passo: Adicionar variáveis no Vercel

## Situação atual

✅ Você já tem 2 variáveis configuradas:

- QUOTE_TO_EMAIL
- QUOTE_FROM_EMAIL

❌ Faltam adicionar 2 variáveis:

- NEXT_PUBLIC_SITE_URL
- RESEND_API_KEY (placeholder por enquanto)

---

## PASSO 1: Encontrar a tela de Environment Variables

### Se você AINDA ESTÁ na tela de import:

```
Vercel Import Screen
├─ Você colou: https://github.com/moreno-4dev20/bonita-landing-kit
├─ Clicou "Continue"
└─ Agora vê: "Configure Project"
   ├─ Project Name
   ├─ Framework (Next.js)
   └─ ⬇️ SCROLL DOWN para ver "Environment Variables"
```

**Ou se já passou dessa tela:**

1. Vá para: https://vercel.com/dashboard
2. Clique no projeto: `bonita-landing-kit`
3. Clique na aba: **Settings**
4. No menu esquerdo: **Environment Variables**

---

## PASSO 2: Adicionar a 3ª variável (NEXT_PUBLIC_SITE_URL)

### Local: Environment Variables screen

```
┌─────────────────────────────────────┐
│ Environment Variables               │
├─────────────────────────────────────┤
│                                     │
│ Existing:                           │
│ ✓ QUOTE_TO_EMAIL                   │
│ ✓ QUOTE_FROM_EMAIL                 │
│                                     │
│ ┌──────────────────────────────┐   │
│ │ + Add Environment Variable   │   │◄─── CLIQUE AQUI
│ └──────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

### Preencha assim:

```
Name:  NEXT_PUBLIC_SITE_URL
Value: https://pimentabonita.vercel.app
```

### Clique: **Save** ou **Add**

---

## PASSO 3: Adicionar a 4ª variável (RESEND_API_KEY - placeholder)

### Clique novamente: **+ Add Environment Variable**

```
┌──────────────────────────────┐
│ + Add Environment Variable   │   ◄─── CLIQUE AQUI NOVAMENTE
└──────────────────────────────┘
```

### Preencha assim:

```
Name:  RESEND_API_KEY
Value: re_placeholder_temporario
```

**⚠️ IMPORTANTE:** Use exatamente: `re_placeholder_temporario`

Depois você substitui pela chave real de Resend.

### Clique: **Save** ou **Add**

---

## PASSO 4: Deploy

### A tela agora deve mostrar:

```
┌─────────────────────────────────────┐
│ Environment Variables               │
├─────────────────────────────────────┤
│ ✓ QUOTE_TO_EMAIL                   │
│ ✓ QUOTE_FROM_EMAIL                 │
│ ✓ NEXT_PUBLIC_SITE_URL             │
│ ✓ RESEND_API_KEY                   │
│                                     │
│ ┌──────────────────┐                │
│ │   Deploy        │   ◄─── CLIQUE AQUI
│ └──────────────────┘                │
│                                     │
└─────────────────────────────────────┘
```

### Clique: **Deploy**

---

## PASSO 5: Aguarde o deploy

```
Deployment Status:
├─ Building... (5-10 segundos)
├─ Preparing Functions...
├─ Creating Edge Config...
└─ ✅ Deployment Completed!
```

**URL do seu site:**

```
https://pimentabonita.vercel.app
```

---

## ✅ Pronto!

Site está ao vivo! Você pode:

1. ✅ Navegar para: https://pimentabonita.vercel.app
2. ✅ Adicionar produtos à lista
3. ✅ Preencher formulário
4. ✅ Enviar orçamento
5. ⚠️ WhatsApp abre (funciona)
6. ⚠️ E-mail vai falhar (placeholder)

---

## 🔄 Depois: Atualizar RESEND_API_KEY com chave real

Quando você conseguir a chave real de Resend (https://resend.com):

1. Volte para: Vercel → Settings → Environment Variables
2. Clique em **RESEND_API_KEY**
3. Mude o valor para: `re_xxxxxxxxxxxxxxxxxxxx` (a chave real)
4. Clique **Save**
5. Vercel redeploy automático em ~30 segundos
6. E-mail passa a funcionar

---

## 📸 Resumo visual das 4 variáveis

```
┌─────────────────────────────────────────────────┐
│ Name                      │ Value               │
├─────────────────────────────────────────────────┤
│ QUOTE_TO_EMAIL            │ pedroniella@gmail.. │
│ QUOTE_FROM_EMAIL          │ pedroniella@gmail.. │
│ NEXT_PUBLIC_SITE_URL      │ https://pimenta... │
│ RESEND_API_KEY            │ re_placeholder_... │
└─────────────────────────────────────────────────┘
```

---

## ❓ Dúvidas?

- **"Não acho o botão + Add"**: Scroll down na página
- **"Deployment está travado"**: Aguarde 2-3 minutos ou recarregue
- **"Erro de build"**: Clique em "View Logs" para ver o erro
