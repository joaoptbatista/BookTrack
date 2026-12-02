# Roteiro do vídeo de demonstração (3 a 6 minutos)

1. **Backend:** `cd backend && npm start`; abrir `http://localhost:3000/api/health` mostrando `status: ok`.
2. **Navegação:** mostrar as 5 abas (Início, Biblioteca, Descobrir, Leitura, Metas) e a navegação Stack (detalhes/formulários, botão voltar).
3. **RF01 — Cadastro:** cadastrar um livro; mostrar a validação (tentar salvar sem título).
4. **RF02 + RF05 — Consulta e pesquisa:** abrir a Biblioteca, pesquisar por título/autor e filtrar por status.
5. **RF03 — Atualização:** editar o livro (parâmetro passado na navegação) e ver o resultado nos detalhes.
6. **RF06 — API externa:** aba Descobrir, pesquisar na Open Library e adicionar um resultado à biblioteca.
7. **Diário:** registrar uma sessão; mostrar o progresso do livro atualizado; editar e excluir uma sessão.
8. **Metas (3ª entidade):** criar, editar, "+1 livro" e excluir uma meta.
9. **RF04 — Exclusão:** excluir um livro de teste.
10. **RF09 — Erros:** desligar o backend e mostrar a mensagem de erro com "Tentar novamente".
11. **RF08 — Persistência:** reiniciar o backend (`Ctrl+C` e `npm start`), reabrir o app e mostrar que os dados continuam.
12. **Entregáveis:** mostrar rapidamente `docs/API.md`, `docs/arquitetura.png`, `docs/er.png` e `backend/schema.sql`.
