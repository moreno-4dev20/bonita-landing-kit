# Deploy no Vercel — Guia passo a passo

## Status atual

✅ Repositório GitHub criado e código enviado:

```
https://github.com/moreno-4dev20/bonita-landing-kit
```

## Próximos passos: Conectar ao Vercel

### 1. Criar conta Vercel (se não tiver)

- Vá para: https://vercel.com/signup
- Clique "Continue with GitHub"
- Autorize o Vercel a acessar seus repositórios

### 2. Importar projeto no Vercel

- Acesse: https://vercel.com/import
- Escolha: "Import Git Repository"
- Cole a URL: `https://github.com/moreno-4dev20/bonita-landing-kit`
- Clique "Continue"

### 3. Configurar variáveis de ambiente

Na tela "Environment Variables", adicione:

```
RESEND_API_KEY = [gerar em console.resend.com]
QUOTE_TO_EMAIL = orcamentos@bonita.example.com (email do Neto)
QUOTE_FROM_EMAIL = orcamentos@bonita.example.com (domínio verificado)
NEXT_PUBLIC_SITE_URL = https://pimentabonita.vercel.app
NODE_ENV = production
```

**Importante:**

- `RESEND_API_KEY`: Gere em https://console.resend.com/api-keys
- `QUOTE_TO_EMAIL` e `QUOTE_FROM_EMAIL`: Precisam ser verificados na Resend

### 4. Deploy

- Clique "Deploy"
- Vercel faz build e deploy automático
- URL será: `https://bonita-landing-kit.vercel.app` ou `https://pimentabonita.vercel.app`

### 5. Deploy automático (CI/CD)

Depois disso, toda vez que você fizer push para `main`:

- GitHub notifica Vercel
- Vercel faz build e deploy automático
- URL fica em produção em ~30 segundos

---

## Configurar domínio próprio (depois)

Se quiser adicionar domínio próprio (ex: `pimentabonita.com.br`):

1. Vá para Vercel Dashboard → Project → Settings → Domains
2. Adicione seu domínio
3. Vercel mostra registros DNS para configurar no registrador
4. Adicione os registros no registrador (GoDaddy, Namecheap, etc.)
5. Vercel valida e ativa SSL automático

---

## Checklist final

- [ ] Conta Vercel criada
- [ ] Projeto importado do GitHub
- [ ] Variáveis de ambiente configuradas
- [ ] Deploy realizado
- [ ] Site acessível em `pimentabonita.vercel.app`
- [ ] Testar fluxo completo:
  - [ ] Navegar ao site
  - [ ] Adicionar produtos
  - [ ] Preencher formulário
  - [ ] Enviar orçamento
  - [ ] ✅ WhatsApp abre
  - [ ] ✅ E-mail chega na caixa da Bonita
