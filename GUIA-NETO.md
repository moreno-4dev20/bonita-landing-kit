# 📖 Guia de Manutenção — Para Neto

**Bonita Alimentos Landing Kit**  
_Tudo que você precisa saber para manter o site funcionando_

---

## 🎯 Introdução

Seu site está no ar em: **https://bonita-landing-kit.vercel.app**

Este guia mostra como você (Neto) pode:

- ✅ Atualizar produtos e preços
- ✅ Trocar fotos dos produtos
- ✅ Receber orçamentos por WhatsApp e e-mail
- ✅ Resolver problemas comuns

**Não é necessário saber programação!**

---

## 📋 Índice rápido

1. [Como o site funciona](#como-funciona)
2. [Receber pedidos](#receber-pedidos)
3. [Atualizar produtos](#atualizar-produtos)
4. [Trocar fotos](#trocar-fotos)
5. [Renovar domínio e e-mail](#renovar)
6. [Resolver problemas](#problemas)
7. [Contatos importantes](#contatos)

---

## 🏗️ Como o site funciona {#como-funciona}

```
Cliente acessa site
       ↓
Vê catálogo (você controla)
       ↓
Adiciona produtos à lista
       ↓
Preenche formulário
       ↓
Clica "Enviar orçamento"
       ↓
✅ WhatsApp: mensagem chega aqui
✅ E-mail: recebe também
```

**Tudo começa com o arquivo de produtos:** `data/products.json`

Quando você altera este arquivo, o site se atualiza automaticamente!

---

## 📱 Receber pedidos {#receber-pedidos}

### WhatsApp

Quando um cliente envia um orçamento, o WhatsApp **abre automaticamente** com a mensagem pronta:

```
Olá! 👋

Gostaria de um orçamento para:

Amendoim crocante — Pimenta
Quantidade: 2 potes de 2,1 kg

Meu nome: Maria Souza
Meu WhatsApp: (71) 99999-8888
Minha cidade: Salvador

Referência do pedido: ORC-20261212-ABCD
```

Você recebe no seu WhatsApp. **Nada a fazer** — é automático!

### E-mail

Um e-mail com o pedido também chega em: **pedroniella@gmail.com** (ou o e-mail que configuramos)

---

## 🛒 Atualizar produtos {#atualizar-produtos}

### Passo 1: Abrir arquivo de produtos

Você tem duas opções:

**OPÇÃO A — Sem programação (recomendado)**

1. Baixe a planilha Excel de preços
2. Abra em qualquer programa (Excel, Google Sheets, LibreOffice)
3. Altere preços e pesos
4. Envie para Pedro via WhatsApp

Pedro atualiza o site automaticamente em 2 minutos.

**OPÇÃO B — Fazer você mesmo (precisa Git + terminal)**

1. Acesse: https://github.com/moreno-4dev20/bonita-landing-kit
2. Clique em: `data/products.json`
3. Clique em: ✏️ (edit)
4. Altere valores
5. Clique: "Commit changes"

---

### Passo 2: Alterar preços

**NO ARQUIVO:** `data/products.json`

Procure por:

```json
{
  "id": "amendoim-pimenta",
  "nome": "Amendoim crocante — Pimenta",
  "preco_centavos": 9000,
  "peso_liquido_g": 2100
}
```

**Altere assim:**

```json
"preco_centavos": 10000      (R$ 100,00 — em centavos!)
"peso_liquido_g": 2100       (peso em gramas)
```

**Salve.** Site atualiza automaticamente em ~2 minutos!

---

### Passo 3: Adicionar novo produto

Se você tiver um novo produto, adicione ao arquivo:

```json
{
  "id": "novo-produto",
  "slug": "novo-produto",
  "nome": "Nome do Produto",
  "sabor": "Sabor ou null",
  "marca": "Bonita",
  "categoria": "amendoim",
  "unidade_venda": "pote",
  "quantidade_texto": "2,1 kg",
  "peso_liquido_g": 2100,
  "peso_drenado_g": null,
  "unidades": null,
  "preco_centavos": 9000,
  "exibir_preco": false,
  "imagem": "fotos/novo-produto.jpg",
  "destaque": true,
  "status": "ativo",
  "ingredientes": null,
  "alergicos": null,
  "informacao_nutricional": null,
  "conservacao": null,
  "observacoes_internas": null,
  "ordem": 20
}
```

**⚠️ Importante:** Precisa de foto também (veja "Trocar fotos")

---

## 📸 Trocar fotos {#trocar-fotos}

### Onde ficam as fotos?

Todas as fotos estão em: **`public/images/`**

### Como trocar uma foto

1. Acesse: https://github.com/moreno-4dev20/bonita-landing-kit
2. Vá para: `public/images/`
3. Clique no arquivo de foto que quer trocar
4. Clique: ⋯ (três pontos) → Delete
5. Clique: "Add file" → "Upload files"
6. Selecione a nova foto
7. Clique: "Commit changes"

**Site atualiza em ~2 minutos!**

### Padrão para novas fotos

- **Formato:** JPG ou PNG
- **Tamanho:** Máximo 500 KB (comprima se necessário)
- **Nome do arquivo:** `nome-do-produto.jpg` (minúsculas, sem espaços)
- **Exemplo:** `amendoim-pimenta.jpg`

---

## 🔄 Renovar domínio e e-mail {#renovar}

### Domínio

Domínio: **bonita-landing-kit.vercel.app** (Vercel — sem custo!)

Se quiser domínio próprio (ex: pimentabonita.com.br):

1. Registre em: GoDaddy, Namecheap ou Registro.br
2. Configure em Vercel (Pedro faz isso)
3. Renove anualmente

### E-mail

E-mail de orçamentos: **pedroniella@gmail.com** (sua conta Gmail)

Nunca expira automaticamente. Apenas:

- Mantenha a senha segura
- Não exclua a conta
- Configure 2FA se possível

**Se quiser mudar de e-mail:**

1. Informe novo e-mail para Pedro
2. Pedro atualiza em 2 minutos

---

## 🔧 Resolver problemas {#problemas}

### Problema: Site fora do ar

**Solução:**

1. Acesse: https://bonita-landing-kit.vercel.app
2. Se não carregar: aguarde 30 segundos (redeploy automático)
3. Se ainda não funcionar: contate Pedro

### Problema: Foto não aparece

**Solução:**

1. Verifique se o nome do arquivo no `products.json` está igual ao arquivo
2. Exemple certo: `"imagem": "fotos/amendoim-pimenta.jpg"`
3. Redeloy site (vá em Vercel e clique "Redeploy")

### Problema: Preço não mudou

**Solução:**

1. Verifique se salvou o arquivo `products.json`
2. Aguarde 2-5 minutos (site atualiza automaticamente)
3. Recarregue a página (Ctrl+F5)
4. Se ainda não funcionar: contate Pedro

### Problema: Orçamento não chegou no WhatsApp

**Solução:**

1. Verifique se o cliente preencheu o WhatsApp correto
2. Cliente pode ter bloqueado pop-ups — avisar para abrir manualmente
3. Se persistir: contate Pedro

### Problema: Orçamento não chegou no e-mail

⚠️ **Esperado por enquanto** — e-mail está em placeholder (Pedro resolve com API key Resend)

---

## 📞 Contatos importantes {#contatos}

| Item                     | Contato                      |
| ------------------------ | ---------------------------- |
| **Site fora do ar**      | Pedro via WhatsApp           |
| **Dúvidas**              | Pedro                        |
| **Domínio**              | Pedro                        |
| **Orçamento não chegou** | Pedro                        |
| **Trocar foto/preço**    | Você mesmo (GitHub) ou Pedro |

---

## ✅ Checklist de operações rotineiras

### Diárias

- [ ] Verificar WhatsApp para novos orçamentos
- [ ] Verificar e-mail para novos orçamentos

### Semanais

- [ ] Verificar se site está carregando normalmente

### Mensais

- [ ] Revisar preços vs. custo (atualizar se necessário)
- [ ] Revisar fotos (trocar se ficarem ruins)

### Anuais

- [ ] Renovar domínio (se não for Vercel)
- [ ] Verificar validade do certificado SSL (automático no Vercel)

---

## 🎓 Dicas úteis

### Dica 1: Testar antes de publicar

Antes de fazer uma alteração grande:

1. Faça a alteração
2. Acesse o site
3. Verifique se ficou como você esperava
4. Se não gostar, desfaça (Ctrl+Z no GitHub)

### Dica 2: Fazer backup

GitHub faz backup automaticamente de tudo!

Se você cometer um erro:

1. Vá para: https://github.com/moreno-4dev20/bonita-landing-kit
2. Clique: "Commits"
3. Procure o commit anterior (antes do erro)
4. Clique: "Revert"
5. Pronto! Desfez a alteração.

### Dica 3: Atualizar em lote

Se precisa alterar vários preços:

1. Baixe a planilha Excel
2. Altere tudo lá
3. Mande para Pedro (1 arquivo = 1 atualização rápida)

---

## 📝 Exemplo completo: Atualizar preço de um produto

**Cenário:** Amendoim subiu de preço. Atualizar de R$ 90,00 para R$ 110,00.

**Passos:**

1. Acesse GitHub: https://github.com/moreno-4dev20/bonita-landing-kit
2. Clique em: `data/products.json`
3. Clique em: ✏️ (edit)
4. Procure por: `"id": "amendoim-pimenta"`
5. Altere: `"preco_centavos": 9000` → `"preco_centavos": 11000`
6. Clique: "Commit changes"
7. Escreva: "Atualizar preço do amendoim para R$ 110,00"
8. Clique: "Commit"
9. Aguarde 2-5 minutos
10. Acesse o site e verifique!

**Pronto! 🎉 Preço atualizado automaticamente.**

---

## 🆘 Precisa de ajuda?

**Contate Pedro via WhatsApp com:**

- Descrição do problema
- Screenshot (foto da tela)
- Quando começou

Resolvemos em ~24 horas.

---

**Última atualização:** 2026-12-12  
**Versão do site:** 1.0.0  
**URL:** https://bonita-landing-kit.vercel.app
