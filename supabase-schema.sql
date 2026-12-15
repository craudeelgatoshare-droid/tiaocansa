-- =========================================================
-- TIÃO GAMES — banco global (Supabase / PostgreSQL)
-- Rode este arquivo inteiro no SQL Editor do Supabase.
-- Ele cria contas por nome+senha (sem e-mail), placares
-- diário/semanal/geral e as funções que o site usa.
-- =========================================================

-- No Supabase o pgcrypto fica no schema "extensions"; por isso as funções
-- abaixo usam "search_path = public, extensions" (necessário para crypt/gen_salt).
create extension if not exists pgcrypto;

-- ---------- CONTAS ----------
create table if not exists public.tiao_players (
  name       text primary key,
  name_key   text unique not null,
  pass_hash  text not null,
  token      uuid not null default gen_random_uuid(),
  coins      integer not null default 0,
  skins      jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- para quem já rodou a versão anterior:
alter table public.tiao_players add column if not exists coins integer not null default 0;
alter table public.tiao_players add column if not exists skins jsonb not null default '{}'::jsonb;

-- ---------- PONTUAÇÕES ----------
create table if not exists public.tiao_scores (
  id         bigserial primary key,
  player     text not null,
  game_id    text not null,
  score      integer not null check (score >= 0),
  title      text,
  created_at timestamptz not null default now()
);

create index if not exists tiao_scores_game_time_idx
  on public.tiao_scores (game_id, created_at desc);
create index if not exists tiao_scores_player_idx
  on public.tiao_scores (lower(player), game_id, score desc);

-- ---------- LEITURA PÚBLICA (sem expor senhas) ----------
create or replace view public.tiao_scores_public as
  select name, game_id, score, title, created_at
  from (
    select player as name, game_id, score, title, created_at
    from public.tiao_scores
  ) s;

grant select on public.tiao_scores_public to anon, authenticated;

-- ---------- REGISTRAR ----------
create or replace function public.tiao_register(p_name text, p_pass text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_key  text := lower(btrim(coalesce(p_name, '')));
  v_pass text := coalesce(p_pass, '');
  v_token uuid;
begin
  if length(v_name) < 3 then
    return jsonb_build_object('ok', false, 'msg', 'O nome precisa ter pelo menos 3 letras.');
  end if;
  if length(v_name) > 14 then
    return jsonb_build_object('ok', false, 'msg', 'O nome pode ter no máximo 14 caracteres.');
  end if;
  if v_name !~* '^[A-Za-z0-9À-ÿ .-]+$' then
    return jsonb_build_object('ok', false, 'msg', 'Use apenas letras, números, espaço, ponto ou hífen.');
  end if;
  if length(v_pass) < 3 then
    return jsonb_build_object('ok', false, 'msg', 'A senha precisa ter pelo menos 3 caracteres.');
  end if;
  if exists (select 1 from public.tiao_players where name_key = v_key) then
    return jsonb_build_object('ok', false, 'msg', 'Esse nome já está cadastrado. Tente entrar.');
  end if;

  insert into public.tiao_players (name, name_key, pass_hash)
  values (v_name, v_key, crypt(v_pass, gen_salt('bf')))
  returning token into v_token;

  return jsonb_build_object('ok', true, 'name', v_name, 'token', v_token);
end;
$$;

-- ---------- ENTRAR ----------
create or replace function public.tiao_login(p_name text, p_pass text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_key text := lower(btrim(coalesce(p_name, '')));
  v_row public.tiao_players%rowtype;
begin
  select * into v_row from public.tiao_players where name_key = v_key;
  if not found then
    return jsonb_build_object('ok', false, 'msg', 'Conta não encontrada. Crie uma conta primeiro.');
  end if;
  if v_row.pass_hash <> crypt(coalesce(p_pass, ''), v_row.pass_hash) then
    return jsonb_build_object('ok', false, 'msg', 'Senha incorreta.');
  end if;
  return jsonb_build_object('ok', true, 'name', v_row.name, 'token', v_row.token);
end;
$$;

-- ---------- ENVIAR PONTUAÇÃO (logado) ----------
create or replace function public.tiao_submit(
  p_token uuid, p_game text, p_score integer, p_title text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_name text;
begin
  select name into v_name from public.tiao_players where token = p_token;
  if v_name is null then
    return jsonb_build_object('ok', false, 'msg', 'Sessão expirada. Entre novamente.');
  end if;
  insert into public.tiao_scores (player, game_id, score, title)
  values (v_name, btrim(p_game), greatest(0, p_score), coalesce(p_title, ''));
  return jsonb_build_object('ok', true, 'name', v_name);
end;
$$;

-- ---------- ENVIAR PONTUAÇÃO (convidado) ----------
create or replace function public.tiao_submit_guest(
  p_game text, p_score integer, p_title text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  insert into public.tiao_scores (player, game_id, score, title)
  values ('Convidado', btrim(p_game), greatest(0, p_score), coalesce(p_title, ''));
  return jsonb_build_object('ok', true, 'name', 'Convidado');
end;
$$;

-- ---------- PERFIL (moedas + skins) ----------
create or replace function public.tiao_profile(p_token uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_row public.tiao_players%rowtype;
begin
  select * into v_row from public.tiao_players where token = p_token;
  if not found then
    return jsonb_build_object('ok', false, 'msg', 'Sessão expirada. Entre novamente.');
  end if;
  return jsonb_build_object('ok', true, 'name', v_row.name, 'coins', v_row.coins, 'skins', v_row.skins);
end;
$$;

create or replace function public.tiao_save_profile(p_token uuid, p_coins integer, p_skins jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_name text;
begin
  select name into v_name from public.tiao_players where token = p_token;
  if v_name is null then
    return jsonb_build_object('ok', false, 'msg', 'Sessão expirada. Entre novamente.');
  end if;
  update public.tiao_players
     set coins = greatest(0, coalesce(p_coins, 0)),
         skins = coalesce(p_skins, '{}'::jsonb)
   where token = p_token;
  return jsonb_build_object('ok', true, 'name', v_name);
end;
$$;

-- ---------- PERMISSÕES ----------
revoke all on public.tiao_players from anon, authenticated;
revoke all on public.tiao_scores from anon, authenticated;
grant execute on function public.tiao_register(text, text) to anon, authenticated;
grant execute on function public.tiao_login(text, text) to anon, authenticated;
grant execute on function public.tiao_submit(uuid, text, integer, text) to anon, authenticated;
grant execute on function public.tiao_submit_guest(text, integer, text) to anon, authenticated;
grant execute on function public.tiao_profile(uuid) to anon, authenticated;
grant execute on function public.tiao_save_profile(uuid, integer, jsonb) to anon, authenticated;
