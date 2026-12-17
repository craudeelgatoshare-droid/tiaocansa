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
-- Convidados ficam fora do ranking: só contas com nome aparecem.
create or replace view public.tiao_scores_public as
  select name, game_id, score, title, created_at
  from (
    select player as name, game_id, score, title, created_at
    from public.tiao_scores
    where lower(btrim(player)) <> 'convidado'
  ) s;

grant select on public.tiao_scores_public to anon, authenticated;

-- ---------- FILTRO DE NOMES OFENSIVOS / RESERVADOS ----------
-- Normaliza acentos, leetspeak (4@31!|05$78+269) e letras repetidas.
create or replace function public.tiao_norm_letras(p text)
returns text
language sql
immutable
set search_path = public, extensions
as $$
  select regexp_replace(
    translate(
      translate(lower(coalesce(p, '')),
        'áàâãäéèêëíìîïóòôõöúùûüçñýÿ',
        'aaaaaeeeeiiiiooooouuuucnyy'),
      '4@31!|05$78+269',
      'aaeiiiosstbtzgg'),
    '([a-z])\1+', '\1', 'g');
$$;

-- Retorna: 'ok', 'offensive', 'reserved' ou 'empty'.
create or replace function public.tiao_nome_status(p_name text)
returns text
language plpgsql
immutable
set search_path = public, extensions
as $$
declare
  v_src text := btrim(coalesce(p_name, ''));
  v_acc text;
  v_fold text;
  v_tokens text[];
  v_alt_tokens text[];
  v_compact text;
  v_alt_compact text;
  v_t text;
  v_c text;
  v_w text;
  v_exact text[];
  v_prefix text[];
  v_strong text[];
  v_sep text[];
  v_res_exact text[];
  v_res_pref text[];
begin
  if v_src = '' then
    return 'empty';
  end if;

  -- acentos removidos (mantém dígitos e símbolos para a etapa seguinte)
  v_acc := translate(lower(v_src),
    'áàâãäéèêëíìîïóòôõöúùûüçñýÿ',
    'aaaaaeeeeiiiiooooouuuucnyy');

  -- mesma normalização do site: 2+ dígitos viram separador; depois leetspeak
  v_fold := regexp_replace(v_acc, '[0-9]{2,}', ' ', 'g');
  v_fold := translate(v_fold, '4@31!|05$78+269', 'aaeiiiosstbtzgg');

  -- sequências repetidas tipo "xxx" ou "kkk" (inclusive "x x x")
  if v_fold ~ '(^|[^a-z])x([^a-z]*x){2,}([^a-z]|$)'
     or v_fold ~ '(^|[^a-z])k([^a-z]*k){2,}([^a-z]|$)' then
    return 'offensive';
  end if;

  select coalesce(array_agg(tiao_norm_letras(tok)), array[]::text[])
    into v_tokens
    from regexp_split_to_table(v_fold, '[^a-z]+') as tok
   where tok <> '';

  -- tokens alternativos: remove números no fim de cada pedaço (ex.: "cu1", "admin2")
  select coalesce(array_agg(t), array[]::text[])
    into v_alt_tokens
    from (
      select tiao_norm_letras(regexp_replace(part, '[0-9]+$', '')) as t
        from regexp_split_to_table(v_acc, '[^a-z0-9]+') as part
       where part <> ''
    ) s
   where t <> '';

  v_compact := tiao_norm_letras(array_to_string(v_tokens, ''));
  v_alt_compact := tiao_norm_letras(array_to_string(v_alt_tokens, ''));

  select coalesce(array_agg(tiao_norm_letras(w)), array[]::text[]) into v_exact
    from unnest(array[
      'cu','pau','pica','bicha','anus','sexo','lixo','rola','nazi',
      'babaca','babacas','babacada','babacao','babacona',
      'burro','burra','burrao','burrona','estupido','estupida','tonto','tonta','tontao','tontona',
      'debil','aleijado','aleijada','aleijao',
      'macaco','macaca','macacos','macacas','crioulo','crioula',
      'fdp','vsf','vsfd','vfd','vtnc','tnc','krl','kct','pqp','bct','ppk','pnc',
      'carai','caraio','caray','karaio','kraio',
      'puta','puto','putinha','putinho','pute','puti','foda','fode','foder','fodido','fodida',
      'fudido','fudida','fuder','fodase','fodasse','porra','piranha','cachorra',
      'peido','peida','peidao','mijo','mijao'
    ]) w;

  select coalesce(array_agg(tiao_norm_letras(w)), array[]::text[]) into v_prefix
    from unnest(array[
      'put','fod','fud','porra','vadia','vadio','corno','cornud','cornao',
      'porn','peid','cagao','punhet','prostitut','pedofil'
    ]) w;

  select coalesce(array_agg(tiao_norm_letras(w)), array[]::text[]) into v_strong
    from unnest(array[
      'caralh','kralh','karalh','cacete','merda','bosta',
      'bucet','bocet','xoxot','xerec','xerequ','perereca','pepeca','piroc','pintud',
      'cuzao','cuzud','cuzinh','pauzudo','pauzao','pauzinho','caralho',
      'viado','viada','viadin','viadag','veado','veadin','boiol','baitola',
      'bichona','bichinha','travec','sapatona','sapatao','pederast','xibung',
      'vagab','arromb','safad','tarad','cafetin','cafetao','quenga','chifrud','escroto','escrota',
      'otari','idiot','imbeci','cretin','retardad','mongoloid','debiloid','estupid',
      'desgrac','fodid','fudid','fodase','fodasse','foder','fuder','boquete','punhet',
      'estupr','pedofil','nazista','nazismo','neonazi','hitler','kuklux','racista','racismo'
    ]) w;

  select coalesce(array_agg(tiao_norm_letras(w)), array[]::text[]) into v_sep
    from unnest(array[
      'puta','puto','pute','puti','foda','fode','fodi','fuder','fudid','porra','merda','bosta',
      'caralh','buceta','viado','viada','cuzao','cuzinh','arromb','vagab','vaitomarnocu','tomarnocu',
      'filhadaputa','filhodaputa'
    ]) w;

  select coalesce(array_agg(tiao_norm_letras(w)), array[]::text[]) into v_res_exact
    from unnest(array['adm','mod','staff']) w;

  select coalesce(array_agg(tiao_norm_letras(w)), array[]::text[]) into v_res_pref
    from unnest(array['convidado','admin','moderador','suporte','tiaogames','tiaooficial']) w;

  -- nomes reservados / imitação de equipe ou convidado
  for v_t in select unnest(v_tokens || v_alt_tokens) loop
    if v_t = any(v_res_exact) then
      return 'reserved';
    end if;
    foreach v_w in array v_res_pref loop
      if left(v_t, length(v_w)) = v_w then
        return 'reserved';
      end if;
    end loop;
  end loop;

  foreach v_c in array array[v_compact, v_alt_compact] loop
    if v_c = any(v_res_exact) then
      return 'reserved';
    end if;
    foreach v_w in array v_res_pref loop
      if left(v_c, length(v_w)) = v_w then
        return 'reserved';
      end if;
      if length(v_c) >= length(v_w) and right(v_c, length(v_w)) = v_w then
        return 'reserved';
      end if;
    end loop;
  end loop;

  -- ofensas em tokens inteiros e radicais
  for v_t in select unnest(v_tokens || v_alt_tokens) loop
    if v_t = any(v_exact) then
      return 'offensive';
    end if;
    foreach v_w in array v_prefix loop
      if left(v_t, length(v_w)) = v_w then
        return 'offensive';
      end if;
    end loop;
  end loop;

  -- ofensas no nome compacto (sem espaços/símbolos)
  foreach v_c in array array[v_compact, v_alt_compact] loop
    if v_c = '' then
      continue;
    end if;
    if v_c = any(v_exact) then
      return 'offensive';
    end if;
    foreach v_w in array v_prefix loop
      if left(v_c, length(v_w)) = v_w then
        return 'offensive';
      end if;
    end loop;
    foreach v_w in array v_strong loop
      if position(v_w in v_c) > 0 then
        return 'offensive';
      end if;
    end loop;
  end loop;

  -- letras separadas / muitas palavras: checa termos curtos no compacto
  if coalesce(array_length(v_tokens, 1), 0) >= 3
     or coalesce(array_length(v_alt_tokens, 1), 0) >= 3 then
    foreach v_c in array array[v_compact, v_alt_compact] loop
      foreach v_w in array v_sep loop
        if position(v_w in v_c) > 0 then
          return 'offensive';
        end if;
      end loop;
    end loop;
  end if;

  return 'ok';
end;
$$;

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
  v_nome_status text;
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
  v_nome_status := public.tiao_nome_status(v_name);
  if v_nome_status = 'offensive' then
    return jsonb_build_object('ok', false, 'msg', 'Esse nome contém palavras ofensivas. Escolha um nome respeitoso.');
  end if;
  if v_nome_status = 'reserved' then
    return jsonb_build_object('ok', false, 'msg', 'Esse nome é reservado. Escolha outro nome.');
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

-- ---------- ENVIAR PONTUAÇÃO (convidado não entra no ranking) ----------
create or replace function public.tiao_submit_guest(
  p_game text, p_score integer, p_title text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  -- pontuações de convidado ficam só no navegador; não gravam no ranking global
  return jsonb_build_object(
    'ok', false,
    'guest', true,
    'msg', 'Crie uma conta para entrar no ranking.'
  );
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

-- ---------- LIMPEZA DE NOMES JÁ CADASTRADOS ----------
-- Seguro rodar de novo: só mexe em contas/placares com nome ofensivo ou reservado.
-- Preserva as pontuações de convidados (player = 'Convidado').
update public.tiao_scores
   set player = case when public.tiao_nome_status(player) = 'reserved'
                     then 'Nome reservado' else 'Jogador bloqueado' end
 where player <> 'Convidado'
   and public.tiao_nome_status(player) in ('offensive', 'reserved');

delete from public.tiao_players
 where public.tiao_nome_status(name) in ('offensive', 'reserved');

-- ---------- PERMISSÕES ----------
revoke all on public.tiao_players from anon, authenticated;
revoke all on public.tiao_scores from anon, authenticated;
grant execute on function public.tiao_register(text, text) to anon, authenticated;
grant execute on function public.tiao_login(text, text) to anon, authenticated;
grant execute on function public.tiao_submit(uuid, text, integer, text) to anon, authenticated;
grant execute on function public.tiao_submit_guest(text, integer, text) to anon, authenticated;
grant execute on function public.tiao_profile(uuid) to anon, authenticated;
grant execute on function public.tiao_save_profile(uuid, integer, jsonb) to anon, authenticated;
