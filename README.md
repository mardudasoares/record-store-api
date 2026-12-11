# Record Store API

## Sobre o projeto

Eu escolhi fazer uma API em Node.js com MySQL para cadastrar e consultar discos de uma loja separados por gênero porque eu curto bastante essa estética vintage. Achei que uma loja de discos seria um cenário legal e diferente para aplicar banco de dados relacional e rotas de consulta, simulando a organização de um acervo na prática.

Além da consulta e gerenciamento do catálogo de discos (`albums`) e gêneros (`genres`), a API conta com autenticação via Bearer Token (`adminToken` e `customerToken`), validações de entrada e tratamento padronizado de erros HTTP (`400`, `401`, `403`, `404`, `405` e `409`).

## Como rodar

**Pré-requisitos:** Node.js (versão LTS) e MySQL (com o MySQL Workbench ou o terminal).

1. Instale as dependências: `npm install`
2. Crie o banco rodando, nesta ordem, os scripts `database/schema.sql` e `database/seed.sql`. O `schema.sql` apaga e recria o banco `record_store`.
3. Copie o `.env.example` para `.env` e preencha o usuário e a senha do seu MySQL (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=record_store` e `PORT`).
4. Suba o servidor: `node src/server.js`
5. Teste as rotas: `curl -i http://localhost:3000/albums` e `curl -i "http://localhost:3000/albums?genre=1"`

## Banco de dados

O banco `record_store` tem as tabelas `genres` e `albums` ligadas por um relacionamento 1:N: um gênero tem vários discos, e cada disco pertence a um único gênero. A ligação é a chave estrangeira `genre_id`, em `albums`, que aponta para `genres(id)`. O banco também inclui a estrutura de usuários/autenticação definida em `database/schema.sql`.

**MER (modelo conceitual):**

![MER](docs/mer.png)

**DER (modelo lógico):**

![DER](docs/der.png)

## Arquitetura e justificativa

A aplicação foi estruturada seguindo o padrão **MVC** (Model-View-Controller) em Node.js puro, sem frameworks web externos, organizando as responsabilidades em camadas:

- **Routes:** mapeiam os caminhos e métodos HTTP para os controllers correspondentes e retornam `405 Method Not Allowed` quando o método não é suportado pela rota.
- **Controllers:** recebem a requisição, extraem parâmetros, corpo JSON e cabeçalho de autorização, acionam os modelos/serviços e enviam a resposta HTTP com o código de status adequado.
- **Models / Database:** concentram a conexão com o MySQL (`mysql2`) e as consultas SQL parametrizadas.
- **Middlewares / Validação & Erros:** centralizam a verificação do Bearer Token, o controle de perfil (`admin` vs. `customer`) e o tratamento padronizado de erros (`400`, `401`, `403`, `404`, `409`).

A opção por não utilizar frameworks prontos teve como objetivo praticar diretamente o funcionamento do protocolo HTTP no Node.js (roteamento, parsing de JSON, status codes e headers), mantendo o projeto enxuto e transparente.

## Endpoints

A URL base local é `http://localhost:3000`. Rotas protegidas exigem o cabeçalho `Authorization: Bearer <token>`.

### Autenticação (`auth`)

- `POST /auth/register` (Público): cadastra um novo cliente (`201`, `400`, `409`).
- `POST /auth/login` (Público): autentica usuário e retorna token (`200`, `400`, `401`).
- `GET /auth/me` (Autenticado): retorna os dados do usuário logado (`200`, `401`).
- `POST /auth/logout` (Autenticado): encerra a sessão atual (`200` / `204`, `401`).

### Gêneros (`genres`)

- `GET /genres` (Público): lista todos os gêneros (`200`).
- `GET /genres/:id` (Público): busca um gênero por ID (`200`, `400`, `404`).
- `POST /genres` (Admin): cria um novo gênero (`201`, `400`, `401`, `403`, `409`).
- `PUT /genres/:id` (Admin): atualiza um gênero existente (`200`, `400`, `401`, `403`, `404`, `409`).
- `DELETE /genres/:id` (Admin): remove um gênero sem álbuns vinculados (`204`, `400`, `401`, `403`, `404`, `409`).

### Discos (`albums`)

- `GET /albums` (Público): lista os discos, com suporte a filtro `?genre=1` (`200`, `400`).
- `GET /albums/:id` (Público): busca um disco específico por ID (`200`, `400`, `404`).
- `POST /albums` (Admin): cadastra um novo disco (`201`, `400`, `401`, `403`).
- `PUT /albums/:id` (Admin): atualiza os dados de um disco (`200`, `400`, `401`, `403`, `404`).
- `DELETE /albums/:id` (Admin): remove um disco (`204`, `400`, `401`, `403`, `404`).

### Exemplos de requisição e resposta

Requisição (`POST /albums`):

```http
POST /albums HTTP/1.1
Host: localhost:3000
Authorization: Bearer <adminToken>
Content-Type: application/json

{
  "title": "OK Computer",
  "artist": "Radiohead",
  "releaseYear": 1997,
  "price": 140.00,
  "stock": 4,
  "genreId": 1
}
```

Resposta (`201 Created`):

```json
{
  "id": 13,
  "title": "OK Computer",
  "artist": "Radiohead",
  "releaseYear": 1997,
  "price": 140,
  "stock": 4,
  "genreId": 1
}
```

Resposta de erro (`404 Not Found`):

```json
{
  "error": "Album not found"
}
```

## Collection do Postman

A collection completa com todas as rotas, testes de sucesso, cenários de erro (`400`, `401`, `403`, `404`, `405`, `409`) e respostas de exemplo salvas está disponível em `docs/collection/record-store-api.postman_collection.json`.

Para testar:

1. Importe o arquivo `docs/collection/record-store-api.postman_collection.json` no Postman.
2. Confira se a variável da collection `baseUrl` está configurada como `http://localhost:3000`.
3. Execute `Login admin` (e `Login customer (Ana)`, se quiser testar permissão negada `403`) para preencher automaticamente `adminToken` e `customerToken`.

## Referências

- NODE.JS. **Node.js Documentation**. Disponível em: <https://nodejs.org/docs>. Acesso em: 11 dez. 2026.
- MYSQL. **MySQL 8.0 Reference Manual**. Disponível em: <https://dev.mysql.com/doc/>. Acesso em: 11 dez. 2026.
- POSTMAN. **Postman Learning Center**. Disponível em: <https://learning.postman.com/>. Acesso em: 11 dez. 2026.

## Declaração de uso de Inteligência Artificial

Ferramentas de Inteligência Artificial generativa foram utilizadas como apoio durante o desenvolvimento — incluindo esclarecimento de dúvidas técnicas, organização da arquitetura MVC, auxílio na estruturação dos testes no Postman e revisão desta documentação. Todo o código, banco de dados e requisições foram revisados e testados manualmente antes da entrega.