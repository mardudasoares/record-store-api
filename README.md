# Record Store API

## Sobre o projeto

Eu escolhi fazer uma API em Node.js com MySQL para cadastrar e consultar discos de uma loja separados por gênero porque eu curto bastante essa estética vintage. Achei que uma loja de discos seria um cenário legal e diferente para aplicar banco de dados relacional e rotas de consulta, simulando a organização de um acervo na prática.

## Como rodar

**Pré-requisitos:** Node.js (versão LTS) e MySQL (com o MySQL Workbench ou o terminal).

1. Instale as dependências: `npm install`
2. Crie o banco rodando, nesta ordem, os scripts `database/schema.sql` e `database/seed.sql`. O `schema.sql` apaga e recria o banco `record_store`.
3. Copie o `.env.example` para `.env` e preencha o usuário e a senha do seu MySQL (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=record_store` e `PORT`).
4. Suba o servidor: `node src/server.js`
5. Teste as rotas: `curl -i http://localhost:3000/albums` e `curl -i "http://localhost:3000/albums?genre=1"`

## Banco de dados

O banco `record_store` tem duas tabelas, `genres` e `albums`, ligadas por um relacionamento 1:N: um gênero tem vários discos, e cada disco pertence a um único gênero. A ligação é a chave estrangeira `genre_id`, em `albums`, que aponta para `genres(id)`.

**MER (modelo conceitual):**

![MER](docs/mer.png)

**DER (modelo lógico):**

![DER](docs/der.png)