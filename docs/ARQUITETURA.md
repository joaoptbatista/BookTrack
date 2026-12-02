# Arquitetura e modelo de dados

## Diagrama de arquitetura
![Arquitetura](arquitetura.png)

```mermaid
flowchart LR
  A["App React Native / Expo"] -->|"HTTP JSON (GET/POST/PUT/DELETE)"| B["Backend Node.js + Express"]
  B -->|"SQL (better-sqlite3)"| C[("SQLite")]
  A -->|"HTTPS JSON"| D["Open Library API"]
```

- O **app** nunca acessa o banco diretamente: toda leitura/escrita passa pelo **backend próprio**.
- A **API externa** (Open Library) é consultada pelo app apenas para busca; o livro escolhido é salvo no banco via backend.

## Modelo relacional (SQLite)
![Modelo ER](er.png)

| Tabela | Descrição | Relacionamento |
|---|---|---|
| `books` | Livros da biblioteca | 1 livro → N sessões |
| `reading_sessions` | Sessões de leitura | `book_id` → `books.id` (`ON DELETE CASCADE`) |
| `goals` | Metas anuais de leitura | independente |

Scripts: `backend/schema.sql` (estrutura) e `backend/seed.sql` (dados de exemplo).
