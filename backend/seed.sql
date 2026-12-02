-- Dados de exemplo (opcional) para demonstração:
--   sqlite3 booktrack.db < seed.sql
INSERT INTO books (title, author, status, total_pages, current_page, notes) VALUES
  ('Dom Casmurro', 'Machado de Assis', 'Lendo', 256, 40, 'Clássico da literatura brasileira.'),
  ('Capitães da Areia', 'Jorge Amado', 'Quero ler', 280, 0, ''),
  ('Vidas Secas', 'Graciliano Ramos', 'Concluído', 176, 176, 'Leitura finalizada.');
INSERT INTO reading_sessions (book_id, pages_read, minutes, session_date, notes) VALUES
  (1, 40, 60, '2026-12-01', 'Capítulos iniciais');
INSERT INTO goals (title, target_books, completed_books, year) VALUES
  ('Ler 12 livros no ano', 12, 1, 2026);
