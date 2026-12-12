# ✅ Checklist de Operações Rotineiras

**Bonita Alimentos Landing Kit**  
_Use este checklist para manutenção regular_

---

## 📅 Diário

- [ ] Verificar WhatsApp para novos orçamentos
- [ ] Verificar e-mail para novos orçamentos
- [ ] Site está carregando normalmente?

---

## 📆 Semanal

- [ ] Verificar se site está respondendo (acesse https://bonita-landing-kit.vercel.app)
- [ ] Verificar se há novos orçamentos importantes
- [ ] Atualizar preços se necessário (alterações do mercado)

---

## 🗓️ Mensal

- [ ] Revisar relatório de acessos/vendas (Vercel Analytics)
- [ ] Atualizar fotos de produtos (se ficarem ruins)
- [ ] Revisar preços vs. custo (ajustar se necessário)
- [ ] Verificar se há reclamações via WhatsApp/e-mail

---

## 📊 Trimestral

- [ ] Backup completo do projeto (GitHub faz automaticamente)
- [ ] Revisar se há produtos que precisam ser removidos
- [ ] Adicionar novos produtos (se houver)
- [ ] Testar fluxo completo (fazer um "orçamento de teste")

---

## 🔄 Anual

- [ ] Renovar domínio (se não for Vercel)
- [ ] Verificar validade de certificado SSL (automático em Vercel)
- [ ] Atualizar dependências (Pedro faz)
- [ ] Revisar segurança e performance

---

## 🚨 Se algo der errado

### Site fora do ar?

1. Acesse: https://bonita-landing-kit.vercel.app
2. Aguarde 30 segundos (pode estar atualizando)
3. Se persistir: Contate Pedro via WhatsApp

### Orçamento não chegou?

1. Verifique WhatsApp (cliente pode ter bloqueado pop-up)
2. Verifique e-mail (spam folder?)
3. Orçamento aparece no site? (referência?)
4. Se persistir: Contate Pedro

### Foto não aparece?

1. Recarregue página (Ctrl+F5)
2. Aguarde 2 minutos (site atualiza)
3. Se persistir: Contate Pedro

### Preço não atualizou?

1. Verifique se salvou em GitHub
2. Aguarde 2-5 minutos
3. Recarregue página (Ctrl+F5)
4. Se persistir: Contate Pedro

---

## 📝 Atualizar Produtos — Resumo Rápido

### Mudar preço:

1. GitHub → `data/products.json`
2. Altere `preco_centavos`
3. Commit
4. Aguarde 2 minutos ✓

### Trocar foto:

1. GitHub → `public/images/`
2. Upload nova foto
3. Commit
4. Aguarde 2 minutos ✓

### Adicionar produto:

1. GitHub → `data/products.json`
2. Adicione objeto com todos os campos
3. GitHub → `public/images/`
4. Upload foto
5. Commit
6. Aguarde 2 minutos ✓

---

## 📞 Contatos

| Situação               | Ação                                   |
| ---------------------- | -------------------------------------- |
| Site fora do ar        | Contatar Pedro (WhatsApp)              |
| Dúvida sobre atualizar | Ler GUIA-NETO.md ou contatar Pedro     |
| Problemas técnicos     | Contatar Pedro (WhatsApp + screenshot) |
| Novas funcionalidades  | Contatar Pedro                         |

---

## 📊 Métricas a monitorar

- **Visitantes/mês**: Vercel Analytics
- **Orçamentos/mês**: Contar no WhatsApp/e-mail
- **Tempo de carregamento**: Vercel Analytics
- **Erros**: Vercel Logs

---

## 🎯 Metas

- Site sempre responsivo (<2s)
- 0 erros em produção
- Fotos sempre atualizadas
- Preços sempre corretos
- Orçamentos sempre chegam

---

**Última atualização:** 2026-12-12  
**Versão:** 1.0.0
