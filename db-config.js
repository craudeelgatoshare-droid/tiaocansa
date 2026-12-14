/* =========================================================
   TIÃO GAMES — configuração do banco global
   ---------------------------------------------------------
   Opção A (recomendada): Supabase
     1. Crie o projeto em https://supabase.com
     2. Rode o arquivo supabase-schema.sql no SQL Editor
     3. Em Project Settings > API copie "Project URL" e a
        chave "anon public" e cole abaixo.
     4. No Supabase, em Authentication > Providers, não é
        preciso ativar nada: o site usa as funções RPC.

   Opção B: deixe vazio. O site funciona com ranking e contas
   locais neste navegador, sem erro.

   IMPORTANTE: a chave "service_role" NUNCA deve ir para o site.
   Use somente a chave "anon public".
   ========================================================= */
window.TIAO_DB = {
  url: '',   // exemplo: 'https://xxxxxxxx.supabase.co'
  key: ''    // exemplo: 'eyJhbGciOiJIUzI1NiIsInR5cCI6...'
};
