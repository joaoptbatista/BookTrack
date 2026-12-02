# BookTrack — Gerenciador de Biblioteca Pessoal

Aplicativo mobile full stack (React Native + backend próprio + banco SQLite + API externa) desenvolvido para a atividade **Projeto Segunda Unidade — Desenvolvimento Mobile Full Stack**.

**Integrantes:** Matheus, Victor, Alice, João Pedro e Ricardo. As atividades de cada um estão em [`docs/RELATORIO_PARTICIPACAO.md`](docs/RELATORIO_PARTICIPACAO.md).

> O BookTrack não abre livros para ler. Ele é um caderno de leitura: você lê em outro lugar (Kindle, papel, PDF) e anota aqui o progresso, as sessões e as metas.

## Como funciona

O app (celular) conversa com o backend (computador), e o backend guarda tudo no banco.

```
Celular (app) ⇄ Backend (Node/Express) ⇄ Banco SQLite
      └──────⇄ Open Library (API externa)
```

Por isso são **dois terminais** abertos ao mesmo tempo: um para o backend e outro para o app.

## Funcionalidades
- **CRUD completo** de livros, sessões de leitura e metas, tudo operável pelo app.
- **Pesquisa e filtro** por título, autor e status (processados no backend).
- **API externa:** Open Library (busca de livros e capas) com importação para a biblioteca.
- **Diário de leitura:** cada sessão atualiza automaticamente o progresso do livro.
- **Metas anuais** com barra de progresso.
- **Persistência** em SQLite: os dados permanecem após fechar o app ou reiniciar o backend.
- Formulários com **validação**, **mensagens de erro** claras, **indicadores de carregamento** e botão "Tentar novamente".

## Tecnologias
React Native (Expo SDK 54) · React Navigation (Stack + Bottom Tabs) · Node.js + Express · SQLite (better-sqlite3) · fetch · Open Library API.

## Requisitos
- Node.js (versão LTS)
- App **Expo Go** atualizado no celular
- Celular e computador na **mesma rede Wi-Fi**

## Como executar

### 1. Backend (terminal 1)
```bash
cd backend
npm install
npm start
```
Deve aparecer: `BookTrack API rodando na porta 3000`.
Teste no navegador: http://localhost:3000/api/health
O arquivo `booktrack.db` é criado automaticamente.
(Opcional) dados de exemplo: `sqlite3 booktrack.db < seed.sql`.

### 2. Aplicativo (terminal 2)
```bash
cd mobile
npm install
npx expo start -c
```
Escaneie o QR Code com o Expo Go. Mantenha os dois terminais abertos enquanto usa o app.

### 3. Testes automatizados da API
Com o backend **parado**:
```bash
cd backend
npm test
```

## Problemas comuns
- **O app não conecta ao backend:** o app descobre sozinho o IP do computador (`mobile/src/config.js`). Se não funcionar, crie o arquivo `mobile/.env` com o IPv4 do PC (no Windows, veja com `ipconfig`):
  ```
  EXPO_PUBLIC_API_URL=http://SEU_IPV4:3000/api
  ```
  e reinicie com `npx expo start -c`. Se o Windows pedir, libere a porta 3000 no firewall.
- **Rede da faculdade não funciona:** use o hotspot do celular ligado ao computador.
- **Erro no `npm install` do backend (better-sqlite3, Python ou node-gyp):** dentro de `backend`, rode `npm install better-sqlite3@latest`. Se ainda falhar, use o Node LTS.
- **O Expo Go diz que o projeto é incompatível:** o projeto usa o SDK 54. Atualize o Expo Go na loja.
- **O app abre, mas não carrega dados:** confira se o backend está rodando no outro terminal.

## Como usar o app

| Aba | O que faz |
|---|---|
| **Início** | Resumo da biblioteca, leituras em andamento e meta atual |
| **Biblioteca** | Lista de livros, com pesquisa por título/autor e filtro por status |
| **Descobrir** | Busca livros na Open Library e adiciona à biblioteca |
| **Leitura** | Diário: histórico de sessões de leitura |
| **Metas** | Metas de leitura com barra de progresso |

### Passo a passo
1. **Cadastrar um livro:** Biblioteca → **+ Novo livro** → título, autor, status, total de páginas, página atual e anotações → **Salvar livro**. Só título e autor são obrigatórios, e a página atual não pode passar do total.
   Exemplo: *Dom Casmurro*, *Machado de Assis*, status *Lendo*, 256 páginas, página atual 40.
2. **Pesquisar e filtrar:** na Biblioteca, digite parte do título ou autor e use os filtros de status.
3. **Editar ou excluir:** toque no livro → **Editar livro** ou **Excluir livro**.
4. **Registrar leitura:** na tela do livro, **Registrar leitura deste livro** → páginas lidas, minutos e data → salvar. O progresso do livro sobe sozinho.
5. **Buscar na internet:** aba Descobrir → digite um título ou autor → **Pesquisar** → **Adicionar à biblioteca**.
6. **Criar uma meta:** aba Metas → **+ Nova meta** (ex.: "Ler 12 livros", quantidade 12). Use **+1 livro** a cada livro concluído.
7. **Persistência:** reinicie o backend (`Ctrl+C` e `npm start`), reabra o app e os dados continuam lá.

## Estrutura do projeto
```
backend/
  server.js        API REST (Express) + SQLite
  schema.sql       Script do banco (tabelas e relacionamentos)
  seed.sql         Dados de exemplo
  test.js          Testes automatizados
mobile/
  App.js           Entrada do app
  src/
    config.js      URL do backend e da API externa
    api.js         Requisições HTTP (backend próprio e Open Library)
    context/       Estado global (AppContext)
    components/    Button, Field, Chips, BookCard, ProgressBar, Loading, ErrorState...
    screens/       9 telas
    navigation/    Stack + Bottom Tabs
docs/
  API.md                    Documentação dos endpoints (requisições e respostas)
  ARQUITETURA.md            Diagrama de arquitetura + modelo do banco
  arquitetura.png, er.png   Diagramas
  RELATORIO_PARTICIPACAO.md Relatório de participação
  ROTEIRO_VIDEO.md          Roteiro da apresentação em vídeo
```

## Telas (9)
| Tela | Função |
|---|---|
| Início | Resumo, leituras em andamento e meta atual |
| Biblioteca | Lista (FlatList), pesquisa e filtro por status |
| Descobrir | Busca na Open Library e importação |
| Leitura (Diário) | Histórico de sessões, editar/excluir |
| Metas | Lista de metas, +1 livro, editar/excluir |
| Detalhes do livro | Progresso, anotações e sessões do livro (recebe `id` por parâmetro) |
| Livro (formulário) | Cadastro/edição validada (recebe `book` por parâmetro) |
| Sessão (formulário) | Cadastro/edição validada |
| Meta (formulário) | Cadastro/edição validada |

## Banco de dados
SQLite com 3 tabelas: `books`, `reading_sessions` (FK `book_id` → `books.id`, `ON DELETE CASCADE`) e `goals`.
Veja [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) e `backend/schema.sql`.

## Documentação da API
Base: `http://localhost:3000/api`. Detalhes e exemplos em [`docs/API.md`](docs/API.md).

| Recurso | Rotas |
|---|---|
| Saúde | `GET /health` |
| Livros | `GET /books?q=&status=` · `GET /books/:id` · `POST /books` · `PUT /books/:id` · `DELETE /books/:id` |
| Sessões | `GET /sessions?book_id=` · `GET /sessions/:id` · `POST /sessions` · `PUT /sessions/:id` · `DELETE /sessions/:id` |
| Metas | `GET /goals` · `GET /goals/:id` · `POST /goals` · `PUT /goals/:id` · `DELETE /goals/:id` |

Status HTTP usados: `200`, `201`, `400`, `404`, `500`.

## Arquitetura
![Arquitetura](docs/arquitetura.png)

## Checklist do enunciado
| Exigência do PDF | Onde está |
|---|---|
| React Native, mínimo 6 telas | 9 telas em `mobile/src/screens/` |
| Componentização | `mobile/src/components/` |
| `useState` / `useEffect` | Em todas as telas (`useFocusEffect` para recarregar ao focar) |
| `FlatList` | Início, Biblioteca, Descobrir, Leitura, Metas e Detalhes |
| Formulários com validação | Livro, Sessão e Meta (erros por campo) |
| Erros e carregamento | `Loading`, `ErrorState` e `Alert`; timeout nas requisições |
| `fetch` | `mobile/src/api.js` |
| React Navigation: Stack + Bottom Tabs | `mobile/src/navigation/index.js`, com parâmetros entre telas |
| API externa | Open Library (`DiscoverScreen`) |
| Backend próprio REST (GET/POST/PUT/DELETE, JSON, status HTTP, validações) | `backend/server.js` |
| Banco persistente, ≥ 3 entidades, CRUD | SQLite: `books`, `reading_sessions`, `goals` |
| RF01–RF09 | Cadastro, consulta, edição, exclusão, pesquisa/filtro, API externa, navegação, persistência e tratamento de erros |
| Entregáveis | Código, `schema.sql`, `docs/API.md`, este README, `docs/arquitetura.png`, vídeo (`docs/ROTEIRO_VIDEO.md`) e relatório (`docs/RELATORIO_PARTICIPACAO.md`) |

## Antes de entregar
1. Preencha `docs/RELATORIO_PARTICIPACAO.md` com a participação real de cada integrante.
2. Rode backend + app e teste cada item do roteiro `docs/ROTEIRO_VIDEO.md`.
3. Grave o vídeo de demonstração.
4. Todos devem saber explicar o código (exigência do enunciado).