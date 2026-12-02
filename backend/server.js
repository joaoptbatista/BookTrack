const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// ---------------------------------------------------------------------------
// Banco de dados (SQLite) — o arquivo é criado automaticamente na 1ª execução
// ---------------------------------------------------------------------------
const db = new Database(process.env.DB_PATH || path.join(__dirname, "booktrack.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
CREATE TABLE IF NOT EXISTS books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Quero ler',
  total_pages INTEGER NOT NULL DEFAULT 0,
  current_page INTEGER NOT NULL DEFAULT 0,
  notes TEXT DEFAULT '',
  cover_url TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS reading_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  book_id INTEGER NOT NULL,
  pages_read INTEGER NOT NULL,
  minutes INTEGER NOT NULL DEFAULT 0,
  session_date TEXT NOT NULL,
  notes TEXT DEFAULT '',
  FOREIGN KEY(book_id) REFERENCES books(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS goals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  target_books INTEGER NOT NULL,
  completed_books INTEGER NOT NULL DEFAULT 0,
  year INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_book ON reading_sessions(book_id);
`);

// ---------------------------------------------------------------------------
// Helpers de validação
// ---------------------------------------------------------------------------
const VALID_STATUS = ["Quero ler", "Lendo", "Concluído", "Pausado"];
const sendError = (res, status, message) => res.status(status).json({ error: message });
const isInt = (v) => v !== "" && v !== null && v !== undefined && Number.isInteger(Number(v));
const isDate = (v) => {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};
const likeEscape = (s) => String(s).replace(/[\\%_]/g, (c) => `\\${c}`);

// Garante que :id seja um inteiro positivo (400 em vez de "não encontrado" para lixo)
app.param("id", (req, res, next, id) => {
  if (!/^\d+$/.test(id)) return sendError(res, 400, "Identificador inválido.");
  next();
});

const getBook = (id) => db.prepare("SELECT * FROM books WHERE id = ?").get(id);
const getSession = (id) => db.prepare("SELECT * FROM reading_sessions WHERE id = ?").get(id);
const getGoal = (id) => db.prepare("SELECT * FROM goals WHERE id = ?").get(id);

function validateBook(b) {
  if (typeof b.title !== "string" || !b.title.trim()) return "Título é obrigatório.";
  if (typeof b.author !== "string" || !b.author.trim()) return "Autor é obrigatório.";
  if (!VALID_STATUS.includes(b.status)) return "Status inválido.";
  if (!isInt(b.total_pages) || Number(b.total_pages) < 0) return "Total de páginas deve ser um inteiro maior ou igual a zero.";
  if (!isInt(b.current_page) || Number(b.current_page) < 0) return "Página atual deve ser um inteiro maior ou igual a zero.";
  if (Number(b.current_page) > Number(b.total_pages)) return "A página atual não pode superar o total de páginas.";
  return null;
}

function validateSession(s) {
  if (!isInt(s.pages_read) || Number(s.pages_read) <= 0) return "Informe uma quantidade válida de páginas lidas (maior que zero).";
  if (!isInt(s.minutes) || Number(s.minutes) < 0) return "Minutos deve ser um inteiro maior ou igual a zero.";
  if (!isDate(s.session_date)) return "Informe a data no formato AAAA-MM-DD.";
  return null;
}

function validateGoal(g) {
  if (typeof g.title !== "string" || !g.title.trim()) return "Informe o título da meta.";
  if (!isInt(g.target_books) || Number(g.target_books) <= 0) return "A meta deve ser um número inteiro maior que zero.";
  if (!isInt(g.completed_books) || Number(g.completed_books) < 0) return "Livros concluídos deve ser um inteiro maior ou igual a zero.";
  if (!isInt(g.year) || Number(g.year) < 2000 || Number(g.year) > 2100) return "Informe um ano válido.";
  return null;
}

// Ajusta o progresso do livro somando `delta` páginas (pode ser negativo)
function adjustBookProgress(bookId, delta) {
  const book = getBook(bookId);
  if (!book) return;
  let next = Math.max(0, Number(book.current_page) + delta);
  if (Number(book.total_pages) > 0) next = Math.min(Number(book.total_pages), next);
  let status = book.status;
  if (Number(book.total_pages) > 0 && next >= Number(book.total_pages)) status = "Concluído";
  else if (delta > 0 && status !== "Pausado") status = "Lendo";
  else if (delta < 0 && status === "Concluído") status = next > 0 ? "Lendo" : "Quero ler";
  db.prepare("UPDATE books SET current_page = ?, status = ? WHERE id = ?").run(next, status, bookId);
}

// ---------------------------------------------------------------------------
// Saúde
// ---------------------------------------------------------------------------
app.get("/api/health", (req, res) => res.json({ status: "ok", app: "BookTrack API" }));

// ---------------------------------------------------------------------------
// LIVROS — CRUD completo + pesquisa/filtro (?q=&status=)
// ---------------------------------------------------------------------------
app.get("/api/books", (req, res) => {
  const q = String(req.query.q || "").trim();
  const status = String(req.query.status || "").trim();
  if (status && !VALID_STATUS.includes(status)) return sendError(res, 400, "Status inválido.");
  const like = `%${likeEscape(q)}%`;
  const rows = db.prepare(`
    SELECT * FROM books
    WHERE (title LIKE ? ESCAPE '\\' OR author LIKE ? ESCAPE '\\')
      AND (? = '' OR status = ?)
    ORDER BY created_at DESC, id DESC
  `).all(like, like, status, status);
  res.json(rows);
});

app.get("/api/books/:id", (req, res) => {
  const book = getBook(req.params.id);
  if (!book) return sendError(res, 404, "Livro não encontrado.");
  res.json(book);
});

app.post("/api/books", (req, res) => {
  const b = { status: "Quero ler", total_pages: 0, current_page: 0, notes: "", cover_url: "", ...req.body };
  const error = validateBook(b);
  if (error) return sendError(res, 400, error);
  const result = db.prepare(`INSERT INTO books (title,author,status,total_pages,current_page,notes,cover_url)
    VALUES (?,?,?,?,?,?,?)`).run(b.title.trim(), b.author.trim(), b.status, Number(b.total_pages), Number(b.current_page), String(b.notes || ""), String(b.cover_url || ""));
  res.status(201).json(getBook(result.lastInsertRowid));
});

app.put("/api/books/:id", (req, res) => {
  const old = getBook(req.params.id);
  if (!old) return sendError(res, 404, "Livro não encontrado.");
  const b = { ...old, ...req.body };
  const error = validateBook(b);
  if (error) return sendError(res, 400, error);
  db.prepare("UPDATE books SET title=?,author=?,status=?,total_pages=?,current_page=?,notes=?,cover_url=? WHERE id=?")
    .run(b.title.trim(), b.author.trim(), b.status, Number(b.total_pages), Number(b.current_page), String(b.notes || ""), String(b.cover_url || ""), req.params.id);
  res.json(getBook(req.params.id));
});

app.delete("/api/books/:id", (req, res) => {
  const result = db.prepare("DELETE FROM books WHERE id = ?").run(req.params.id);
  if (!result.changes) return sendError(res, 404, "Livro não encontrado.");
  res.json({ message: "Livro excluído com sucesso." });
});

// ---------------------------------------------------------------------------
// SESSÕES DE LEITURA — CRUD (mantém o progresso do livro sincronizado)
// ---------------------------------------------------------------------------
app.get("/api/sessions", (req, res) => {
  const bookId = req.query.book_id;
  if (bookId !== undefined && !/^\d+$/.test(String(bookId))) return sendError(res, 400, "book_id inválido.");
  const rows = db.prepare(`
    SELECT s.*, b.title AS book_title FROM reading_sessions s
    JOIN books b ON b.id = s.book_id
    WHERE (? IS NULL OR s.book_id = ?)
    ORDER BY s.session_date DESC, s.id DESC
  `).all(bookId ?? null, bookId ?? null);
  res.json(rows);
});

app.get("/api/sessions/:id", (req, res) => {
  const s = db.prepare(`SELECT s.*, b.title AS book_title FROM reading_sessions s
    JOIN books b ON b.id = s.book_id WHERE s.id = ?`).get(req.params.id);
  if (!s) return sendError(res, 404, "Sessão não encontrada.");
  res.json(s);
});

app.post("/api/sessions", (req, res) => {
  const s = { minutes: 0, notes: "", ...req.body };
  if (!isInt(s.book_id)) return sendError(res, 400, "Selecione um livro.");
  if (!getBook(s.book_id)) return sendError(res, 404, "Livro não encontrado.");
  const error = validateSession(s);
  if (error) return sendError(res, 400, error);
  const create = db.transaction(() => {
    const result = db.prepare("INSERT INTO reading_sessions (book_id,pages_read,minutes,session_date,notes) VALUES (?,?,?,?,?)")
      .run(Number(s.book_id), Number(s.pages_read), Number(s.minutes), s.session_date, String(s.notes || ""));
    adjustBookProgress(Number(s.book_id), Number(s.pages_read));
    return result.lastInsertRowid;
  });
  res.status(201).json(getSession(create()));
});

app.put("/api/sessions/:id", (req, res) => {
  const old = getSession(req.params.id);
  if (!old) return sendError(res, 404, "Sessão não encontrada.");
  const s = { ...old, ...req.body, book_id: old.book_id }; // o livro da sessão não muda
  const error = validateSession(s);
  if (error) return sendError(res, 400, error);
  db.transaction(() => {
    db.prepare("UPDATE reading_sessions SET pages_read=?,minutes=?,session_date=?,notes=? WHERE id=?")
      .run(Number(s.pages_read), Number(s.minutes), s.session_date, String(s.notes || ""), req.params.id);
    adjustBookProgress(old.book_id, Number(s.pages_read) - Number(old.pages_read));
  })();
  res.json(getSession(req.params.id));
});

app.delete("/api/sessions/:id", (req, res) => {
  const old = getSession(req.params.id);
  if (!old) return sendError(res, 404, "Sessão não encontrada.");
  db.transaction(() => {
    db.prepare("DELETE FROM reading_sessions WHERE id=?").run(req.params.id);
    adjustBookProgress(old.book_id, -Number(old.pages_read));
  })();
  res.json({ message: "Sessão excluída." });
});

// ---------------------------------------------------------------------------
// METAS DE LEITURA — CRUD (terceira entidade)
// ---------------------------------------------------------------------------
app.get("/api/goals", (req, res) =>
  res.json(db.prepare("SELECT * FROM goals ORDER BY year DESC, id DESC").all()));

app.get("/api/goals/:id", (req, res) => {
  const g = getGoal(req.params.id);
  if (!g) return sendError(res, 404, "Meta não encontrada.");
  res.json(g);
});

app.post("/api/goals", (req, res) => {
  const g = { completed_books: 0, year: new Date().getFullYear(), ...req.body };
  const error = validateGoal(g);
  if (error) return sendError(res, 400, error);
  const result = db.prepare("INSERT INTO goals (title,target_books,completed_books,year) VALUES (?,?,?,?)")
    .run(g.title.trim(), Number(g.target_books), Number(g.completed_books), Number(g.year));
  res.status(201).json(getGoal(result.lastInsertRowid));
});

app.put("/api/goals/:id", (req, res) => {
  const old = getGoal(req.params.id);
  if (!old) return sendError(res, 404, "Meta não encontrada.");
  const g = { ...old, ...req.body };
  const error = validateGoal(g);
  if (error) return sendError(res, 400, error);
  db.prepare("UPDATE goals SET title=?,target_books=?,completed_books=?,year=? WHERE id=?")
    .run(g.title.trim(), Number(g.target_books), Number(g.completed_books), Number(g.year), req.params.id);
  res.json(getGoal(req.params.id));
});

app.delete("/api/goals/:id", (req, res) => {
  const result = db.prepare("DELETE FROM goals WHERE id=?").run(req.params.id);
  if (!result.changes) return sendError(res, 404, "Meta não encontrada.");
  res.json({ message: "Meta excluída." });
});

// ---------------------------------------------------------------------------
// Tratamento de erros globais
// ---------------------------------------------------------------------------
app.use("/api", (req, res) => sendError(res, 404, "Rota não encontrada."));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return sendError(res, 400, "JSON inválido no corpo da requisição.");
  console.error(err);
  sendError(res, 500, "Erro interno do servidor.");
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () => console.log(`BookTrack API rodando na porta ${PORT}`));
}
module.exports = app;
