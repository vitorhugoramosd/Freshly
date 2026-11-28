-- =====================================================================
-- FRESHLY: script do banco de dados
-- Como usar: no Supabase, abra "SQL Editor" > "New query", cole tudo
-- e clique em "Run". Pode rodar mais de uma vez sem problema.
-- =====================================================================

-- Tabela principal: cada linha é um alimento que o usuário cadastrou.
create table if not exists public.alimentos (
  id            uuid primary key default gen_random_uuid(),
  -- dono do alimento; auth.uid() é o id do usuário logado
  user_id       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome          text not null check (char_length(nome) between 1 and 80),
  quantidade    numeric(10,2) not null default 1 check (quantidade > 0),
  unidade       text not null default 'un',
  categoria     text not null default 'Outros',
  local         text not null default 'Geladeira' check (local in ('Geladeira','Freezer','Despensa')),
  validade      date not null,
  preco         numeric(10,2) check (preco is null or preco >= 0),
  -- ativo = ainda está em casa; consumido = foi usado; descartado = foi para o lixo
  status        text not null default 'ativo' check (status in ('ativo','consumido','descartado')),
  finalizado_em timestamptz,
  criado_em     timestamptz not null default now()
);

create index if not exists alimentos_user_validade_idx
  on public.alimentos (user_id, status, validade);

-- ---------------------------------------------------------------------
-- RLS (Row Level Security = segurança por linha)
-- Liga uma "trava" na tabela: cada usuário só enxerga e mexe nas
-- linhas em que user_id é ele mesmo. Sem isso, qualquer um com a
-- chave pública leria os dados de todo mundo.
-- ---------------------------------------------------------------------
alter table public.alimentos enable row level security;

drop policy if exists "dono le"      on public.alimentos;
drop policy if exists "dono insere"  on public.alimentos;
drop policy if exists "dono altera"  on public.alimentos;
drop policy if exists "dono apaga"   on public.alimentos;

create policy "dono le"     on public.alimentos for select using (user_id = (select auth.uid()));
create policy "dono insere" on public.alimentos for insert with check (user_id = (select auth.uid()));
create policy "dono altera" on public.alimentos for update using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "dono apaga"  on public.alimentos for delete using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Regras extras (versão 1.0.0). Também podem rodar mais de uma vez.
-- "not valid" vale só para linhas novas ou alteradas, para não quebrar
-- cadastros antigos que estejam fora da regra.
-- ---------------------------------------------------------------------
alter table public.alimentos drop constraint if exists alimentos_categoria_valida;
alter table public.alimentos add constraint alimentos_categoria_valida
  check (categoria in ('Frutas','Legumes e verduras','Laticínios','Carnes','Grãos e massas','Bebidas','Congelados','Sobras','Outros')) not valid;

alter table public.alimentos drop constraint if exists alimentos_unidade_valida;
alter table public.alimentos add constraint alimentos_unidade_valida
  check (unidade in ('un','kg','g','L','ml','pacote')) not valid;

-- Ativo não tem data de finalização; consumido e descartado têm
alter table public.alimentos drop constraint if exists alimentos_finalizado_coerente;
alter table public.alimentos add constraint alimentos_finalizado_coerente
  check ((status = 'ativo') = (finalizado_em is null)) not valid;

-- Quando a linha foi alterada pela última vez (preenchida por gatilho)
alter table public.alimentos add column if not exists atualizado_em timestamptz not null default now();

create or replace function public.marcar_atualizado_em()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

drop trigger if exists alimentos_atualizado_em on public.alimentos;
create trigger alimentos_atualizado_em
  before update on public.alimentos
  for each row execute function public.marcar_atualizado_em();

-- Índice para buscar o histórico recente (consumidos e descartados por data)
create index if not exists alimentos_user_finalizado_idx
  on public.alimentos (user_id, status, finalizado_em);

-- ---------------------------------------------------------------------
-- Catálogo de alimentos (versão 1.1.0)
-- catalogo_id: o código do item do catálogo do app (src/data/catalogo.js).
-- Fica vazio quando a pessoa confirma um nome que não está no catálogo.
-- codigo_barras: reservado para o leitor de código de barras.
-- A trava "só entra alimento do catálogo" (check catalogo_id is not null
-- or codigo_barras is not null) NÃO está ligada: o app deixa salvar um
-- nome fora do catálogo depois de confirmar, e guarda a sugestão abaixo.
-- ---------------------------------------------------------------------
alter table public.alimentos add column if not exists catalogo_id text
  check (catalogo_id is null or catalogo_id ~ '^[a-z0-9-]{1,40}$');
alter table public.alimentos add column if not exists codigo_barras text
  check (codigo_barras is null or codigo_barras ~ '^[0-9]{8,14}$');

-- Nomes digitados que não estão no catálogo, para a equipe revisar.
-- A pessoa só consegue inserir; a leitura é pelo painel do Supabase.
create table if not exists public.sugestoes_alimento (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome      text not null check (char_length(nome) between 1 and 80),
  criado_em timestamptz not null default now()
);
alter table public.sugestoes_alimento enable row level security;
drop policy if exists "dono sugere" on public.sugestoes_alimento;
create policy "dono sugere" on public.sugestoes_alimento for insert with check (user_id = (select auth.uid()));
