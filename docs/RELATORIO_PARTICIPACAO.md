# Relatório de participação — BookTrack

**Disciplina:** Desenvolvimento Mobile · **Projeto:** Segunda Unidade (AV2)
**Aplicativo:** BookTrack — Gerenciador de Biblioteca Pessoal

## Divisão das atividades

| Integrante | Matrícula | Área | Atividades realizadas |
|---|---|---|---|
| Alice | 01890697 | Interface e componentes | Criação dos componentes reutilizáveis em React Native (botões, campos, cartão de livro, barra de progresso, telas de carregamento e de erro) e definição do visual do app. |
| Matheus | 01799758 | Telas e navegação | Construção das 9 telas e da navegação com React Navigation (Stack e Bottom Tabs), incluindo a passagem de parâmetros entre telas. |
| João Pedro | 01844043 | Formulários e API externa | Desenvolvimento dos formulários de livro, sessão de leitura e meta, com validação de campos, e integração com a API Open Library na aba Descobrir. |
| Ricardo | 01850180 | Integração, testes, documentação e vídeo | Integração entre app, backend e banco, testes do sistema, elaboração do README, da documentação da API e dos diagramas, e gravação do vídeo de apresentação. |
| Victor | 01818225 | Backend e banco de dados | Desenvolvimento da API REST em Node.js + Express (GET, POST, PUT, DELETE), validações, códigos de status HTTP e modelagem do banco SQLite (books, reading_sessions e goals). |

## Arquivos de cada área

| Área | Arquivos principais |
|---|---|
| Interface e componentes | `mobile/src/components/` |
| Telas e navegação | `mobile/src/screens/`, `mobile/src/navigation/` |
| Formulários e API externa | `mobile/src/screens/*Form*`, `mobile/src/screens/DiscoverScreen.js`, `mobile/src/api.js` |
| Integração, testes, documentação e vídeo | `README.md`, `docs/`, `backend/test.js` |
| Backend e banco de dados | `backend/server.js`, `backend/schema.sql`, `docs/er.png` |

## Observações

- Foram usadas ferramentas de Inteligência Artificial como apoio no desenvolvimento, conforme permitido no enunciado.
- Foi necessário atualizar o projeto para o Expo SDK 54 para funcionar com o Expo Go do celular.
