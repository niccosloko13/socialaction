# Social Acting

**A gente entra em cena. Você vive a história.**

Plataforma de experiências sociais interpretadas por atores reais. O produto principal são ligações telefônicas agendadas; WhatsApp e Instagram complementam as experiências.

## Stack

- Next.js 14 App Router
- React + TypeScript
- PostgreSQL 17 no Neon
- API routes do Next.js
- CSS próprio, sem template visual genérico
- Deploy conectado ao GitHub via Vercel

## Rodar localmente

```bash
npm install
cp .env.example .env.local
npm run dev
```

Preencha as variáveis do banco e do painel no arquivo `.env.local`. Nunca envie esse arquivo ao GitHub.

## Variáveis de ambiente

- `DATABASE_URL`: conexão pooled do PostgreSQL, usando o usuário de aplicação com acesso somente ao schema public.
- `ADMIN_USERNAME`: usuário do painel.
- `ADMIN_PASSWORD_HASH`: hash scrypt da senha administrativa.
- `ADMIN_SESSION_SECRET`: segredo usado para proteger sessões e hashes de IP.

As variáveis de produção, preview e desenvolvimento ficam configuradas no projeto Vercel. Não coloque segredos neste repositório.

## Banco de dados

Projeto Neon: `socialacting-prod`  
Banco: `socialacting`  
Região: AWS São Paulo  
PostgreSQL: 17

Migração inicial: `db/migrations/0001_initial.sql`

Tabelas principais:
- experiences
- actors
- characters
- customers
- orders
- calls
- consent_records
- payments
- admin_sessions
- admin_login_attempts
- order_events

## Painel administrativo

Acesse `/admin-login` para entrar e `/admin` para operar.

O painel permite:
- Acompanhar pedidos recebidos
- Atualizar status e registrar pagamentos manuais
- Registrar consentimento de participantes
- Cadastrar e ativar atores
- Alterar preços e publicar/ocultar experiências
- Agendar ligações e registrar execução
- Alterar a senha administrativa pelo próprio painel

O agendamento exige pagamento marcado como recebido e consentimento registrado.

## Catálogo e preços

- Ligação inesperada: R$ 19,90
- Presente em Cena: R$ 29,90
- Fora do Roteiro: R$ 39,90
- Missão Secreta: R$ 49,90

O preço mínimo configurável no painel é R$ 19,90.

## Limites atuais do MVP

- O formulário público cria uma solicitação real no banco, não uma cobrança.
- Pagamento é confirmado manualmente pela equipe nesta fase.
- A agenda organiza as ligações, mas o ator realiza a chamada manualmente.
- A integração de telefonia e checkout online serão etapas posteriores.
- Presentes não geram ligação até que o destinatário aceite participar.

## Princípios do produto

- Experiências ficcionais interpretadas por profissionais identificados como elenco Social Acting.
- Ligações somente com agendamento e consentimento do participante.
- Nenhuma imitação de pessoas reais, autoridades ou instituições.
- O participante pode interromper a experiência a qualquer momento.
- Gravação não é feita por padrão; qualquer gravação exige autorização específica.
