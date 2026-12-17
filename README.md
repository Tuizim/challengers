# Challengers

Plataforma mobile-first de desafios entre amigos: cada participante é **Líder de Ginásio** de uma categoria exclusiva, cria desafios secretos e batalhas, avalia os desafiantes — e todos competem para ser o primeiro a conquistar todas as insígnias.

Implementação do MVP descrito em `../PRD-Challengers.md`.

## Stack

- **Next.js 16** (App Router, Server Components, Server Actions, `proxy.ts`) + **Tailwind CSS 4**
- **Supabase**: Auth (e-mail/senha com confirmação), Postgres (RLS + funções RPC), Storage (comprovações)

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
Os e-mails locais (confirmação de cadastro, recuperação de senha) chegam no Mailpit: http://127.0.0.1:54324.

### Testes das regras de negócio

```bash
npm run db:reset && npm run test:rules
```

Roda 67 verificações contra a API real com 4 usuários: sigilo dos desafios, sorteio, limite diário (inclusive dois inícios simultâneos), categorias exclusivas, comprovação, permissões de avaliação, concessão de insígnias, campeão e auditoria.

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
- **Avatares e emblemas** são emojis (personalização avançada está fora do MVP).

## Deploy

1. Crie um projeto no Supabase e rode `npx supabase link` + `npx supabase db push`.
2. Em Auth → URL Configuration, cadastre a URL do site e `https://SEU-DOMINIO/auth/callback`.
3. Configure `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` na hospedagem (ex.: Vercel).
