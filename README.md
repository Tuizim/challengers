# Challengers

Plataforma mobile-first de desafios entre amigos: cada participante é **Líder de Ginásio** de uma categoria exclusiva, cria desafios secretos e batalhas, avalia os desafiantes — e todos competem para ser o primeiro a conquistar todas as insígnias.

## Stack

- **Next.js 16** (App Router, Server Components, Server Actions, `proxy.ts`) + **Tailwind CSS 4**
- **Cloudflare Workers** via OpenNext
- **Supabase**: Auth (e-mail/senha), Postgres (RLS + funções RPC), Storage (comprovações)

## Rodando localmente

Pré-requisitos: Node 20+, Docker.

```bash
npm install
cp .env.example .env.local      # os valores locais já funcionam como estão
npm run db:start                # sobe o Supabase local (Docker)
npm run db:reset                # aplica as migrations
npm run seed:demo               # (opcional) liga de demonstração já em andamento
npm run dev                     # http://localhost:3000
```

Contas de demonstração: `arthur@demo.local`, `bia@demo.local`, `caio@demo.local`, `duda@demo.local`, senha `challengers`.
Os e-mails locais (recuperação de senha) chegam no Mailpit: http://127.0.0.1:54324.

### Testes das regras de negócio

```bash
npm run db:reset && npm run test:rules
```

Roda 78 verificações contra a API real com 4 usuários: sigilo dos desafios, sorteio, limite diário (inclusive dois inícios simultâneos), categorias exclusivas, comprovação, permissões de avaliação, concessão de insígnias, campeão e auditoria.

## Arquitetura

**Toda regra crítica vive no banco** (`supabase/migrations/20261217000000_core.sql`). O cliente não tem permissão de escrita em nenhuma tabela: tudo passa por funções `SECURITY DEFINER` que validam participação, papel e estado.

| Regra | Como é garantida |
| --- | --- |
| 1 desafio por dia (RN006/007) | índice único `(grupo, jogador, data local)` + lock por usuário; data calculada no fuso do grupo |
| Categoria exclusiva (RN003) | `unique (group_id, category)` |
| Sigilo do desafio individual (RN010) | RLS: só o líder e quem sorteou enxergam a linha; antes do início só há contagens (`gym_availability`) |
| Sorteio (RN011) | `start_attempt` sorteia no servidor entre os ativos da dificuldade; o resultado fica gravado na tentativa e na auditoria |
| Insígnias e campeão (RN020/026) | `review_attempt` trava o grupo, concede a insígnia e encerra a competição quando o jogador completa todos os ginásios |
| Desafio usado é imutável (RN022) | `save_challenge` recusa edição se houver tentativa; dificuldade fixa após sair de rascunho |
| Comprovação | bucket privado `proofs` com tipos e tamanho (50 MB) restritos; upload só pelo desafiante na própria tentativa; leitura só desafiante + líder |
| Auditoria (17.5) | tabela `audit_log`, sem acesso pelo cliente |

Frontend: `src/app` (rotas), `src/app/actions.ts` (Server Actions que chamam as RPCs), `src/lib/group-data.ts` (carregamento do grupo), `src/components` (insígnia SVG, formulários, upload).

Após mudar o schema: `npm run db:types` para regenerar `src/lib/database.types.ts`.

## Decisões tomadas onde o PRD deixava em aberto

- **Total de insígnias** = ginásios do grupo menos o próprio (ninguém desafia o próprio ginásio).
- **Requisito para iniciar**: todo participante precisa de ginásio com ≥1 desafio individual **e** ≥1 batalha ativos; mínimo de participantes configurável (padrão 3). Só o criador inicia.
- **Entrada e saída**: só durante a configuração. Iniciar a competição encerra o convite; sair no meio mudaria o total de insígnias de todos.
- **Limite diário** é por grupo (quem está em duas ligas tem um desafio por dia em cada).
- **Estados da tentativa** simplificados: `Em andamento` cobre "iniciada / em andamento / aguardando comprovação".
- **Batalhas**: o líder registra o resultado (vitória, derrota, empate, cancelamento com justificativa); o desafiante pode anexar evidências. Validação presencial permite aprovar sem arquivo.
- **Prazo**: após vencer, a comprovação é recusada; a tentativa pode ser encerrada e não bloqueia uma nova em outro dia.
- **Sorteio** prioriza desafios que o jogador ainda não recebeu.
- **Ao surgir o campeão**, tentativas abertas são canceladas ("Competição encerrada").
- **Avatares**: no primeiro acesso (`/welcome`) o jogador define nome e avatar, só entre as imagens de `public/avatars`. A lista fica em `src/lib/avatars.ts` e é imposta no banco; para incluir um avatar, altere os dois (com nova migration).
- **Emblemas** são emojis (personalização avançada está fora do MVP).

## Deploy (Cloudflare Workers + Supabase)

O app roda em **Cloudflare Workers** (não Pages) pelo adaptador [OpenNext](https://opennext.js.org/cloudflare). Configuração em `wrangler.jsonc` e `open-next.config.ts`.

### 1. Supabase

1. Crie um projeto e aplique as migrations: `npx supabase login`, `npx supabase link` e `npx supabase db push --remote` (sem `--remote`, a CLI aplica no banco local). Não rode `seed:demo` em produção.
2. Em Authentication → Sign In / Providers → Email, desative **Confirm email**: o app vai ao ar sem SMTP, e o cadastro já entra direto.

Sem SMTP não há recuperação de senha, por isso o link "Esqueci minha senha" está oculto no login. Para reativar, configure um SMTP em Authentication → Emails e devolva o link para `/forgot-password` em `src/app/(auth)/login/page.tsx`.

### 2. Cloudflare

Em Workers & Pages, crie um **Worker** importando este repositório, com o nome `challengers` (o mesmo `name` de `wrangler.jsonc`; se mudar, ajuste também `services[0].service`).

| Campo | Valor |
| --- | --- |
| Production branch | `main` |
| Build command | `npx opennextjs-cloudflare build` |
| Deploy command | `npx opennextjs-cloudflare deploy` |

Em **variáveis de build** (Build variables, não as de runtime), cadastre antes do primeiro build:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

O Next grava esses valores no bundle durante o build: ao alterá-los, faça um novo build. Nunca cadastre a chave secreta do Supabase; o app não a usa.

### 3. Ligar os dois

Com a URL final em mãos, em Supabase → Authentication → URL Configuration, defina o Site URL como `https://SEU-DOMINIO` e adicione `https://SEU-DOMINIO/auth/callback**` aos Redirect URLs.

### Testar no runtime da Cloudflare

`npm run cf:preview` roda o Worker localmente. `npm run cf:deploy` publica da sua máquina, mas usa as variáveis de `.env.local`: confira se não apontam para o Supabase local.

O suporte do OpenNext a `proxy.ts` ainda é experimental; ao atualizar `next` ou `@opennextjs/cloudflare`, valide antes com `cf:preview`.
