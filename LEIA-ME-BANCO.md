# Tião Games — contas e ranking global

O site funciona **sem banco** (ranking e contas locais neste navegador).
Para o ranking ser **global entre todos os jogadores**, falta apenas rodar o SQL
no projeto Supabase já configurado.

## 1. Crie as tabelas

O arquivo `supabase-schema.sql` já está pronto. Ele cria:

- `tiao_players` — contas por **nome + senha** (senha com bcrypt, sem e-mail), moedas e skins.
- `tiao_scores` — todas as pontuações com data/hora.
- `tiao_scores_public` — leitura pública só do necessário para o ranking.
- Funções RPC: `tiao_register`, `tiao_login`, `tiao_submit`,
  `tiao_submit_guest`, `tiao_profile`, `tiao_save_profile`.
- Filtro de nomes (`tiao_nome_status`): bloqueia nomes ofensivos (inclusive
  com acentos, números e letras repetidas) e nomes reservados/imitação
  (`Admin`, `Convidado` etc.) no cadastro e na limpeza de dados antigos.
  Contas e placares antigos com nomes ofensivos são limpos ao rodar o SQL
  (as pontuações viram “Jogador bloqueado” / “Nome reservado”; convidados
  são preservados no banco, mas ficam fora do ranking). O site também mascara
  nomes ofensivos no ranking mesmo antes de o SQL ser executado.

**Projeto já configurado:** `ztxoperimfnudpslyqrq.supabase.co`

1. Abra o SQL Editor:
   https://supabase.com/dashboard/project/ztxoperimfnudpslyqrq/sql/new
2. Cole todo o conteúdo de `supabase-schema.sql`.
3. Clique em **Run**.

Enquanto o SQL não for executado, o site avisa “Ranking local” e continua
jogável no modo local. Se você já tinha rodado uma versão anterior do SQL,
rode novamente o arquivo inteiro para ativar o filtro de nomes no servidor e
limpar nomes ofensivos já gravados (o script não apaga dados válidos).

## 2. Configuração do cliente

O arquivo `db-config.js` já está preenchido com a **Project URL** e a chave
**publishable/anon** do projeto:

```js
window.TIAO_DB = {
  url: 'https://ztxoperimfnudpslyqrq.supabase.co',
  key: 'sb_publishable_...'
};
```

Nunca use a chave `service_role` ou `secret` no site.

## 3. Publique

As páginas são estáticas (GitHub Pages). Basta subir o site atualizado.
Ao abrir, o cliente busca o ranking global e sincroniza conta, moedas e skins.

## Rankings

- **Diário**: reinicia à meia-noite de Brasília (UTC-3).
- **Semanal**: reinicia segunda-feira à meia-noite de Brasília.
- **Geral**: todos os tempos.
- **Convidados** (sem conta) não aparecem em nenhum ranking: a pontuação
  fica salva apenas neste navegador, como recorde pessoal.

Os filtros são feitos pela data de cada pontuação, sem precisar de job de reset.

## Sem banco configurado

O site continua jogável: contas, carteira, skins e ranking ficam no
`localStorage` do navegador e a nota do ranking avisa “Ranking local”.
