### Maria Eduarda Soares Da Silva
# ADO 3 · Boas Práticas no Servidor: Camadas, Validação e Erros

**Projeto:** Record Store API

## 1. Fundamentação

### Organização em camadas

MVC divide o código em partes, cada uma com uma função. Como a minha API não tem telas, uso apenas três camadas:

* **routes:** liga o método e o caminho a uma função. No projeto, `genre-routes.js` é uma tabela com todas as rotas de gêneros.
* **controllers:** recebe o pedido, valida, chama o model e responde com o status certo.
* **models:** só ele conversa com o banco. É onde ficam os comandos SQL.

O que cada camada **não** pode fazer: a route não valida nem consulta o banco, o controller não escreve SQL, e o model não conhece `request` nem `response`. Se o model recebesse o `response`, as camadas estariam misturadas.

O roteador (`routes/index.js`) percorre a tabela de rotas e usa o `matchPath` para entender o `:id`: ele compara `/genres/:id` com `/genres/5` pedaço por pedaço, e guarda o `5` como `id`.

**Arquitetura alternativa:** a camada de **services**, que fica entre o controller e o model. Ela faria sentido na minha loja se existissem pedidos, por exemplo "só criar o pedido se o disco tiver estoque", porque essa regra envolve mais de uma tabela e não é nem HTTP nem SQL.

### Tratamento de erros

Quando um erro acontece dentro de uma função `async` e ninguém o captura, o Node derruba o servidor inteiro. Isso aconteceu ao tentar criar um gênero repetido, o banco deu erro e o servidor caiu.

A solução foi colocar um único `try/catch` no roteador, que protege todas as rotas:

```js
try {
    return await route.handler({ request, response, params, query: url.searchParams });
} catch (error) {
    return handleError(response, error);
}
```

O `return await` é necessário para o erro cair no `catch`. Sem o `await`, a função sai do `try` antes de a Promise terminar, e o `catch` não captura nada.

O `handleError` transforma erros conhecidos do MySQL em 400 ou 409, e qualquer outro em 500.

**4xx x 5xx:** erro 4xx é culpa do cliente (mandou algo errado), e erro 5xx é culpa do servidor (o cliente mandou certo e o servidor falhou).

**Por que o 500 não devolve a mensagem técnica:** a mensagem mostra nomes de tabelas, colunas e caminhos de arquivos, que ajudam um atacante. Por isso o cliente recebe só `Internal server error`, e o erro completo aparece apenas no terminal.

### Validação

Mesmo com `NOT NULL` e `VARCHAR(50)` no banco, a API valida porque assim consegue dar uma mensagem clara, e porque o banco não conhece todas as regras (ele aceitaria um nome só com espaços). Também evita uma consulta desnecessária ao banco.

O validador (`genre-validator.js`) confere o tipo, se o campo existe, o tamanho máximo (50, igual ao `VARCHAR(50)`) e aplica o `trim`. Ele devolve `{ error }` ou `{ value }`, e quem responde ao cliente é o controller.

**Lista de permissão (whitelist):** só os campos aceitos passam para o model.

```js
return { value: { name } };
```

Se o cliente mandar um `id` junto, ele é ignorado.

### Sanitização e segurança

**SQL Injection** é quando o cliente manda um pedaço de SQL no lugar de um valor, e o servidor executa. Por exemplo, mandar `1 OR 1=1` como id para o banco devolver todos os registros.
 
O `?` protege porque o comando SQL e o valor são enviados separados. O banco trata o valor sempre como dado, nunca como comando:
 
```js
await pool.query('SELECT id, name FROM genres WHERE id = ?', [id]);
```

As credenciais do banco ficam no `.env` para a senha não ir para o GitHub. O `.env` está no `.gitignore`, e o repositório só tem o `.env.example`, sem os valores.

### Status HTTP de erro

| Status | Quando usar | Exemplo na minha API |
| --- | --- | --- |
| 400 | pedido errado | `GET /genres/abc` |
| 404 | o recurso não existe | `GET /genres/999` |
| 405 | a rota existe, mas não aceita o método | `PATCH /genres/1` |
| 409 | conflito com os dados existentes | `POST /genres` com nome repetido |
| 500 | erro inesperado do servidor | `GET /genres` com o MySQL desligado |

## 2. Evidências

### `GET /genres/abc`

```
curl -i http://localhost:3000/genres/abc

HTTP/1.1 400 Bad Request
{"error":"Id must be a positive integer"}
```

O id não é um número, então a API recusa antes de consultar o banco.

### `GET /genres/999`

```
curl -i http://localhost:3000/genres/999

HTTP/1.1 404 Not Found
{"error":"Genre not found"}
```

O id é válido, mas não existe gênero com ele.

### JSON quebrado

```
curl -i -X POST http://localhost:3000/genres -H "Content-Type: application/json" -d "{\"name\":"

HTTP/1.1 400 Bad Request
{"error":"Invalid JSON body"}
```

O corpo está incompleto, e a API responde 400 sem derrubar o servidor.

### Nome só com espaços

```
curl -i -X POST http://localhost:3000/genres -H "Content-Type: application/json" -d "{\"name\":\"   \"}"

HTTP/1.1 400 Bad Request
{"error":"Field name is required"}
```

O `trim` remove os espaços e o validador recusa o nome vazio.

### Nome repetido

```
curl -i -X POST http://localhost:3000/genres -H "Content-Type: application/json" -d "{\"name\":\"Rock\"}"

HTTP/1.1 409 Conflict
{"error":"Duplicate value"}
```

O `UNIQUE` do banco recusou o nome, e o tratador de erros transformou isso em 409.

### Excluir gênero em uso

```
curl -i -X DELETE http://localhost:3000/genres/1

HTTP/1.1 409 Conflict
{"error":"Record is in use and cannot be deleted"}
```

O Rock ainda tem discos, e a chave estrangeira impede a exclusão.

### Método não permitido

```
curl -i -X PATCH http://localhost:3000/genres/1

HTTP/1.1 405 Method Not Allowed
Allow: GET, PUT, DELETE
{"error":"Method not allowed"}
```

A rota existe, mas não aceita PATCH. O `Allow` mostra os métodos aceitos.

### Tentativa de SQL Injection

```
curl -i "http://localhost:3000/genres/1%20OR%201=1"

HTTP/1.1 400 Bad Request
{"error":"Id must be a positive integer"}
```

O texto `1 OR 1=1` não é um número, então é recusado e nunca chega ao SQL.

### Log das requisições

![Log das requisições](ado-3-log.png)

Cada requisição aparece no terminal com método, URL, status e tempo.

### MySQL desligado

![Resposta 500 para o cliente](ado-3-500-cliente.png)

![Erro completo no terminal](ado-3-500-terminal.png)

O cliente recebeu só `Internal server error`, e o terminal mostrou o erro completo (`ECONNREFUSED`). O servidor continuou funcionando, e voltou a responder 200 depois que o MySQL foi religado.

## 3. Conclusão

O código era mais simples e ficava concentrado em poucos arquivos (`src/server.js`, `src/routes.js` e `src/data.js`), onde as rotas, as consultas SQL e as respostas ficavam misturadas. Nesta etapa, a divisão em camadas (routes, controllers, models, validators e o tratador de erros) deixou cada parte do código com uma única função.
Com isso, ficou mais fácil alterar o projeto sem quebrar o resto. Um exemplo concreto: se eu quiser mudar o limite do nome do gênero, mexo só no `genre-validator.js`, e se quiser mudar o formato das mensagens de erro, mexo só no `sendError`, em `utils/http.js`. O tratamento de erros também passou a ser central, o que evita repetir `try/catch` em cada rota.

## Referências

```
OWASP FOUNDATION. Input Validation Cheat Sheet. Disponível em: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html. Acesso em: 10 dez. 2026.
OWASP FOUNDATION. Error Handling Cheat Sheet. Disponível em: https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html. Acesso em: 10 dez. 2026.
NODE.JS. Errors. Node.js Documentation. Disponível em: https://nodejs.org/api/errors.html. Acesso em: 10 dez. 2026.
```

## Declaração de uso de IA

```
ANTHROPIC. Claude (modelo utilizado: Claude Sonnet 5.5). Ferramenta de inteligência artificial generativa.
Data de uso: 9 e 10 dez. 2026.
Finalidade: orientação para reorganizar o código em camadas, o 405 e o log, e para interpretar o erro de autenticação do MySQL.
Arquivos impactados: src/**

```