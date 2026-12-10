# 06 — Segurança de aplicações web

Mentalidade: **nunca confie na entrada**, **dê o mínimo de privilégio**, **falhe de forma segura**, **não guarde o que não precisa**. Use a lista **OWASP Top 10** (versão vigente) como roteiro de revisão.

## Entrada e saída

- **Valide no servidor** (Zod): tipo, tamanho, formato, faixa; **limite o tamanho do corpo** e a quantidade de itens.
- **Nunca confie em dados do cliente para decidir** preço, nome, permissão ou estado: remonte a partir da fonte confiável (catálogo, banco).
- **Escape na saída**: React escapa por padrão; evite `dangerouslySetInnerHTML`; em e-mail HTML, escape todo texto de usuário.
- **Injeção em cabeçalhos de e-mail**: remova quebras de linha de nomes/assuntos.
- Sem redirecionamento aberto; valide URLs de retorno.

## APIs e abuso

- **Limite de requisições** por IP/identificador; **honeypot** simples em formulários públicos; desafio anti-bot só se houver abuso.
- Respostas **mínimas e genéricas** em erro (sem stack trace, sem detalhes de infraestrutura).
- CORS fechado por padrão; métodos permitidos explícitos.
- Idempotência quando a ação pode ser repetida (ex.: mesma referência não gera dois e-mails).

## Segredos e configuração

- Segredos **só no servidor**, em variáveis de ambiente; `.env` fora do git; `.env.example` sem valores reais; **rotacione** se vazar.
- **Nunca** use `NEXT_PUBLIC_*` para segredo.
- Princípio do menor privilégio em chaves de API (escopo restrito, domínio verificado).

## Cabeçalhos de segurança

`Content-Security-Policy` (restritiva, sem `unsafe-inline` quando possível), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'` (ou CSP equivalente). HTTPS sempre.

## Dependências e cadeia de suprimentos

- **Poucas** dependências; **lockfile** versionado; versões **fixadas**; usar versões **publicadas há mais de 14 dias**; `pnpm audit` e atualização planejada.
- Desconfie de pacotes novos/pouco usados; revise scripts de instalação; sem pacotes por conveniência trivial.

## Autenticação e sessão (quando houver)

Hash forte de senha (argon2id/bcrypt), limite de tentativas, cookies `HttpOnly`/`Secure`/`SameSite`, proteção CSRF em ações com cookie, rotação/expiração de sessão, RBAC verificado **no servidor**.

## Logs e privacidade

Registrar eventos úteis **sem dados pessoais** (nem corpo completo de requisições); proteger acesso aos logs; retenção curta.

## Pagamentos e dados sensíveis

**Nunca** tocar em dados de cartão (checkout hospedado do provedor). Webhooks: **verificar assinatura** e processar **uma única vez**.

## Resposta a incidentes (mínimo)

Saber **quem** é avisado, **como** revogar chaves, **como** reverter deploy; manter contatos e procedimento por escrito.

## Checklist de revisão

- [ ] Toda entrada validada no servidor, com limites de tamanho/quantidade?
- [ ] O servidor remonta preço/nome/estado, em vez de confiar no cliente?
- [ ] Saída escapada? Algum `dangerouslySetInnerHTML`?
- [ ] Limite de requisições e honeypot nas rotas públicas?
- [ ] Segredos fora do cliente e do git? Algum `NEXT_PUBLIC_` com segredo?
- [ ] Cabeçalhos de segurança configurados e testados?
- [ ] Dependências auditadas, travadas e mínimas?
- [ ] Logs sem dados pessoais? Erros genéricos para o usuário?

## Quando não aplicar

Não existe "pequeno demais para precisar": formulários públicos recebem ataque automatizado desde o primeiro dia.
