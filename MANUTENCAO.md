# 🔧 Guia Técnico de Manutenção — Para Pedro/Desenvolvedor

**Bonita Alimentos Landing Kit**  
_Procedimentos técnicos, troubleshooting e operações avançadas_

---

## 📋 Índice

1. [Stack técnico](#stack)
2. [Estrutura do projeto](#estrutura)
3. [Atualizar produtos via terminal](#terminal)
4. [Redeploy manual](#redeploy)
5. [Verificar logs](#logs)
6. [Troubleshooting técnico](#troubleshooting)
7. [Segurança](#segurança)
8. [Performance](#performance)

---

## 🛠️ Stack técnico {#stack}

```
Frontend:        Next.js 16.5.1 (App Router)
Runtime:         Node.js 20
Linguagem:       TypeScript (strict mode)
Styling:         Tailwind CSS
State:           Zustand
Validation:      Zod
Testing:         Vitest + Playwright
Hosting:         Vercel
Email:           Resend
Domain:          bonita-landing-kit.vercel.app
Repository:      GitHub (public)
```

---

## 📁 Estrutura do projeto {#estrutura}

```
bonita-landing-kit/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx            # Landing page
│   │   ├── catalogo/           # Catálogo com filtro
│   │   ├── produtos/[slug]     # Detalhe (SSG)
│   │   ├── orcamento/          # Formulário
│   │   ├── privacidade/        # Página legal
│   │   └── api/orcamento       # API de envio
│   ├── components/             # React components
│   ├── features/quote/         # Lógica de orçamento
│   ├── lib/                    # Utilitários
│   ├── content/                # Textos (pt-BR)
│   └── styles/                 # CSS global + tokens
│
├── data/
│   └── products.json           # Catálogo (fonte única)
│
├── e2e/
│   └── fluxo-orcamento.spec.ts # E2E tests (Playwright)
│
├── docs/
│   ├── 00-visao-e-escopo.md
│   ├── 01-identidade-visual.md
│   ├── kb/                     # Base de conhecimento
│   └── ...
│
├── public/
│   └── images/                 # Fotos de produtos
│
├── GUIA-NETO.md                # Guia para Neto
├── MANUTENCAO.md               # Este arquivo
├── PUBLICADO.md                # Status de publicação
├── package.json
├── next.config.ts
├── vercel.json
└── tsconfig.json
```

---

## 📝 Atualizar produtos via terminal {#terminal}

### CLI local

```bash
cd bonita-landing-kit

# Verificar que tudo está pronto
pnpm install
pnpm build

# Atualizar data/products.json
# (editar manualmente ou executar script de importação)

# Testar localmente
pnpm dev
# Acesse: http://localhost:3000

# Commit e push
git add data/products.json
git commit -m "chore: update product prices"
git push origin main

# Vercel faz redeploy automático ~1 minuto
```

### Script de importação (planilha Excel)

Se tiver planilha com preços/pesos:

```bash
# Converter Excel → JSON
pnpm products:import

# Verifica erros
pnpm products:check

# Build para validar
pnpm build

# Se tudo ok, commit
git add data/products.json
git commit -m "chore: import product updates from spreadsheet"
git push
```

---

## 🚀 Redeploy manual {#redeploy}

### Via CLI Vercel

```bash
# Deploy para produção
vercel deploy --prod

# Ou redeploy da última versão
vercel redeploy
```

### Via GitHub

```bash
# Simplesmente fazer push para main
git push origin main

# Vercel webhook detecta e faz deploy automático
# Monitorar em: https://vercel.com/pedroniella-6542s-projects/bonita-landing-kit
```

### Via Vercel Dashboard

1. https://vercel.com/dashboard
2. Projeto: `bonita-landing-kit`
3. Clique: "Redeploy" (botão no topo)
4. Escolha: "Current Production" ou específico
5. Pronto! Deploy em ~30 segundos

---

## 📊 Verificar logs {#logs}

### Build logs

```bash
vercel logs --deployment <deployment-id>
```

### Runtime logs (últimas 24 horas)

```bash
vercel logs bonita-landing-kit.vercel.app --since 24h
```

### Logs com filtro de erro

```bash
vercel logs bonita-landing-kit.vercel.app --query 'level:error' --since 1h
```

### Inspecionar deployment específico

```bash
vercel inspect <deployment-id>
```

---

## 🔍 Troubleshooting técnico {#troubleshooting}

### Build falha: "Vulnerable Next.js version"

**Solução:**

```bash
pnpm update next@latest
pnpm build
git add package.json pnpm-lock.yaml
git commit -m "chore: update Next.js"
git push
```

### Build falha: Erro em products.json

**Solução:**

```bash
# Validar schema
pnpm products:check

# Se falhar, ver erro específico
# Corrigir e commitar
git add data/products.json
git commit -m "fix: correct product schema"
git push
```

### Site retorna 500

**Passos:**

1. Verificar logs: `vercel logs <url> --query 'level:error'`
2. Se for em /api/orcamento: verificar rate-limit ou schema Zod
3. Se for componente: verificar TypeScript

### E-mail não chega

**Checklist:**

- [ ] `RESEND_API_KEY` está configurada em Vercel
- [ ] `QUOTE_TO_EMAIL` está correto
- [ ] `QUOTE_FROM_EMAIL` está verificado em Resend
- [ ] Cliente tem WhatsApp preenchido corretamente

**Debug:**

```bash
# Ver últimos logs de API
vercel logs bonita-landing-kit.vercel.app --query 'api/orcamento' --since 1h

# Testar manualmente (se tiver acesso ao código)
# Enviar orçamento e verificar payload
```

### Foto não aparece

**Checklist:**

1. Arquivo existe em `public/images/`? ✓
2. Nome no `products.json` bate com arquivo? ✓
3. Redeploy: `vercel redeploy`
4. Clear cache: Ctrl+Shift+Delete (browser)

---

## 🔐 Segurança {#segurança}

### Variáveis de ambiente críticas

```bash
# Listar vars configuradas
vercel env list

# Adicionar nova
vercel env add RESEND_API_KEY

# Remover
vercel env rm RESEND_API_KEY

# NÃO COMMITAR .env local!
# .env.local nunca vai para Git
```

### Headers de segurança

Já configurados em `next.config.ts`:

- CSP (Content-Security-Policy)
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Strict-Transport-Security

### Rate limiting

- 5 requisições por IP por 10 minutos
- Implementado em `src/lib/rate-limit.ts`
- Reset manual: reimplantar (rate-limit está em memória)

### Honeypot

Campo `website` no formulário (escondido):

- Se preenchido = bot
- Request retorna 200 (fake success)
- Email não é enviado

---

## ⚡ Performance {#performance}

### Monitorar Core Web Vitals

```bash
# Via Vercel Analytics
vercel analytics

# Ou dashboard: https://vercel.com/analytics
```

### Verificar bundle size

```bash
pnpm build
# Verifica na saída do build

# Ou usar: next/bundle-analyzer
```

### Cache headers

- Estáticos: `max-age=31536000` (1 ano)
- Dinâmicos: `max-age=0, must-revalidate`
- Já configurado em Next.js

### Image optimization

```bash
# Otimizar imagens antes de fazer upload
pnpm images:optimize

# Redimensiona e converte para WebP/AVIF
```

---

## 📈 Monitorar em produção

### Alertas úteis

Configure em Vercel → Settings → Alerts:

- Build Failure
- Excessive Function Duration
- Status Anomaly

### Métricas importantes

```bash
# Custom metrics (se implementados)
vercel metrics

# Ou checker: Lighthouse CI
# (configure em CI/CD)
```

---

## 🔄 CI/CD

### GitHub Actions

Já configurado:

- Lint + typecheck em PR
- Testes em PR
- Deploy automático em merge para main

### Rodas localmente antes de push

```bash
# Lint
pnpm lint

# Type check
pnpm typecheck

# Testes
pnpm test

# Build
pnpm build

# Se tudo passar, push
git push origin main
```

---

## 📞 Contatos e recursos

| Item             | Link                                                |
| ---------------- | --------------------------------------------------- |
| Vercel Dashboard | https://vercel.com/dashboard                        |
| GitHub Repo      | https://github.com/moreno-4dev20/bonita-landing-kit |
| Resend Console   | https://resend.com/api-keys                         |
| Site Produção    | https://bonita-landing-kit.vercel.app               |
| Logs Vercel      | `vercel logs` (CLI)                                 |
| Docs Next.js     | https://nextjs.org/docs                             |

---

**Versão:** 1.0.0  
**Atualizado:** 2026-12-12
