# Documentação da API REST — BookTrack

- **Base URL:** `http://<IP_DO_COMPUTADOR>:3000/api` (local: `http://localhost:3000/api`)
- **Formato:** requisições e respostas em JSON (`Content-Type: application/json`).
- **Erros:** sempre no formato `{ "error": "mensagem" }`.

| Código | Significado |
|---|---|
| `200 OK` | Consulta, atualização ou exclusão concluída |
| `201 Created` | Registro criado |
| `400 Bad Request` | Dados inválidos / ID inválido / JSON malformado |
| `404 Not Found` | Registro ou rota não encontrada |
| `500 Internal Server Error` | Erro inesperado no servidor |

---

## Saúde

### `GET /health`
```json
{ "status": "ok", "app": "BookTrack API" }
```

---

## Livros (`books`)

Status válidos: `Quero ler`, `Lendo`, `Concluído`, `Pausado`.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/books` | Lista livros. Parâmetros opcionais: `q` (busca em título/autor), `status` |
| GET | `/books/:id` | Consulta um livro |
| POST | `/books` | Cria um livro |
| PUT | `/books/:id` | Atualiza um livro (campos omitidos são mantidos) |
| DELETE | `/books/:id` | Exclui o livro e, em cascata, suas sessões |

### `GET /books?q=casmurro&status=Lendo` → `200`
```json
[
  { "id": 1, "title": "Dom Casmurro", "author": "Machado de Assis", "status": "Lendo",
    "total_pages": 256, "current_page": 40, "notes": "", "cover_url": "",
    "created_at": "2026-12-02 18:00:00" }
]
```

### `POST /books`
Campos: `title` (obrigatório), `author` (obrigatório), `status`, `total_pages`, `current_page`, `notes`, `cover_url`.
```json
{ "title": "Dom Casmurro", "author": "Machado de Assis", "status": "Quero ler",
  "total_pages": 256, "current_page": 0, "notes": "" }
```
**Resposta `201`**
```json
{ "id": 1, "title": "Dom Casmurro", "author": "Machado de Assis", "status": "Quero ler",
  "total_pages": 256, "current_page": 0, "notes": "", "cover_url": "",
  "created_at": "2026-12-02 18:00:00" }
```
**Resposta `400`** (ex.: sem título)
```json
{ "error": "Título é obrigatório." }
```

### `PUT /books/1`
```json
{ "status": "Lendo", "current_page": 40 }
```
**Resposta `200`:** livro atualizado. **`404`:** `{ "error": "Livro não encontrado." }`

### `DELETE /books/1` → `200`
```json
{ "message": "Livro excluído com sucesso." }
```

---

## Sessões de leitura (`reading_sessions`)

O progresso do livro (`current_page` e `status`) é mantido sincronizado automaticamente ao criar, editar ou excluir sessões.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/sessions` | Lista sessões (com `book_title`). Parâmetro opcional: `book_id` |
| GET | `/sessions/:id` | Consulta uma sessão |
| POST | `/sessions` | Cria sessão e soma as páginas ao livro |
| PUT | `/sessions/:id` | Atualiza sessão (ajusta o progresso pela diferença de páginas) |
| DELETE | `/sessions/:id` | Exclui sessão e desfaz as páginas no livro |

### `POST /sessions`
Campos: `book_id`, `pages_read` (> 0), `session_date` (`AAAA-MM-DD`), `minutes`, `notes`.
```json
{ "book_id": 1, "pages_read": 20, "minutes": 35, "session_date": "2026-12-02", "notes": "Capítulo 1" }
```
**Resposta `201`**
```json
{ "id": 1, "book_id": 1, "pages_read": 20, "minutes": 35, "session_date": "2026-12-02", "notes": "Capítulo 1" }
```
**Erros:** `400` `{ "error": "Informe a data no formato AAAA-MM-DD." }` · `404` `{ "error": "Livro não encontrado." }`

### `PUT /sessions/1`
```json
{ "pages_read": 25, "minutes": 40 }
```
### `DELETE /sessions/1` → `200`
```json
{ "message": "Sessão excluída." }
```

---

## Metas (`goals`)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/goals` | Lista metas |
| GET | `/goals/:id` | Consulta uma meta |
| POST | `/goals` | Cria meta |
| PUT | `/goals/:id` | Atualiza meta |
| DELETE | `/goals/:id` | Exclui meta |

### `POST /goals`
```json
{ "title": "Ler 12 livros no ano", "target_books": 12, "completed_books": 0, "year": 2026 }
```
**Resposta `201`**
```json
{ "id": 1, "title": "Ler 12 livros no ano", "target_books": 12, "completed_books": 0, "year": 2026 }
```
**Resposta `400`**
```json
{ "error": "A meta deve ser um número inteiro maior que zero." }
```

---

## API externa (consumida diretamente pelo app)

**Open Library Search** — `GET https://openlibrary.org/search.json?q=<termo>&limit=15&fields=key,title,author_name,first_publish_year,number_of_pages_median,cover_i`

Usada na tela *Descobrir*. O resultado escolhido é salvo no banco por meio de `POST /books` do backend próprio.
