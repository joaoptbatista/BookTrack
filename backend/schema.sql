-- BookTrack - esquema do banco de dados (SQLite)
-- Script em SQL padrao: roda no SQLite e nao gera erros no VS Code.
-- O backend (server.js) tambem cria estas tabelas sozinho ao iniciar.
-- Uso manual (banco novo): sqlite3 booktrack.db < schema.sql
-- Observacao: o backend ativa "PRAGMA foreign_keys = ON" na conexao,
-- o que garante o ON DELETE CASCADE entre books e reading_sessions.

CREATE TABLE books (
  id            INTEGER PRIMARY KEY,
  title         TEXT    NOT NULL,
  author        TEXT    NOT NULL,
  status        TEXT    NOT NULL DEFAULT 'Quero ler',
  total_pages   INTEGER NOT NULL DEFAULT 0,
  current_page  INTEGER NOT NULL DEFAULT 0,
  notes         TEXT    DEFAULT '',
  cover_url     TEXT    DEFAULT '',
  created_at    TEXT    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reading_sessions (
  id            INTEGER PRIMARY KEY,
  book_id       INTEGER NOT NULL,
  pages_read    INTEGER NOT NULL,
  minutes       INTEGER NOT NULL DEFAULT 0,
  session_date  TEXT    NOT NULL,
  notes         TEXT    DEFAULT '',
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

CREATE TABLE goals (
  id               INTEGER PRIMARY KEY,
  title            TEXT    NOT NULL,
  target_books     INTEGER NOT NULL,
  completed_books  INTEGER NOT NULL DEFAULT 0,
  year             INTEGER NOT NULL
);

CREATE INDEX idx_sessions_book ON reading_sessions(book_id);