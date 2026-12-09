### Maria Eduarda Soares Da Silva
# ADO 2 · Banco de Dados Relacional: Modelagem do Projeto

**Projeto:** Record Store API

## 1. Fundamentação

### Banco de dados relacional (SQL)

Um banco de dados relacional utiliza o conceito de entidades (tabelas), tuplas (linhas) e colunas. Os dados são armazenados em tabelas que podem estar ou não relacionadas. Cada coluna representa um atributo específico dos dados e cada linha representa uma instância desses dados. A tabela `albums` tem uma linha para cada disco e colunas como `title`, `artist` e `price`. Cada tabela possui uma chave primária (Primary Key), que a identifica de maneira exclusiva, e o relacionamento entre tabelas é feito com chaves estrangeiras (Foreign Key): em `albums`, a coluna `genre_id` aponta para a tabela `genres`.

O banco de dados não relacional (NoSQL) surgiu como uma solução para trabalhar com dados não estruturados, e não como um substituto. Ele armazena e busca dados sem necessariamente usar tabelas, geralmente em formato de documento, coluna, grafos ou chave-valor. A diferença principal é que no relacional a estrutura (tabelas, colunas e tipos) é definida antes e todas as linhas seguem o mesmo formato, enquanto no não relacional cada registro pode ter campos diferentes. Na minha loja, todo disco tem título, artista e preço, por isso a estrutura fixa do relacional combina bem.

### Entidade, atributo e relacionamento

Entidade é aquilo sobre o que o sistema guarda informação e vira uma tabela, atributo é uma característica da entidade e vira uma coluna, e relacionamento é a forma como as entidades se ligam. No meu projeto são:

* **Gênero** (`genre` no MER, tabela `genres`): atributos `id` e `name`.
* **Disco** (`album` no MER, tabela `albums`): atributos `id`, `title`, `artist`, `release_year`, `price` e `stock`.
* **Relacionamento:** "um gênero tem vários discos" ou, lendo ao contrário, "um disco pertence a um gênero". É um 1:N, com o gênero no lado 1 e o disco no lado N.

A coluna `genre_id` não faz parte dos atributos do disco no MER. Ela só aparece no modelo lógico (DER), onde o relacionamento vira uma chave estrangeira.

### Cardinalidade

Os relacionamentos ligam as entidades entre si, e a cardinalidade define quantos registros de uma entidade podem se relacionar com a outra: 1:1 (um para um), 1:N (um para muitos) e N:N (muitos para muitos). 

* **1:1:** um disco e os detalhes da sua edição (código de barras e gravadora). Cada disco tem no máximo um registro de detalhes, e cada registro de detalhes pertence a um único disco. (exemplo ilustrativo, não está no meu banco)
* **1:N:** um gênero e seus discos. Um gênero, como Rock, tem vários discos, mas cada disco pertence a um só gênero.
* **N:N:** pedidos e discos. Um pedido pode ter vários discos, e o mesmo disco pode aparecer em vários pedidos. (exemplo ilustrativo, não está no meu banco)

Como o N:N não pode ser representado diretamente em tabelas, ele é transformado em uma tabela associativa (ou intermediária), que recebe as chaves primárias das duas entidades como chaves estrangeiras. No exemplo da loja, ela se chamaria `order_items`, ligando `orders` e `albums`, e cada linha dela representa um disco dentro de um pedido. Ele exige essa tabela intermediária porque não há onde colocar a chave estrangeira. Se eu guardasse vários `album_id` em uma coluna de `orders`, o campo teria vários valores e quebraria a 1FN. E se eu colocasse `order_id` em `albums`, cada disco só poderia estar em um pedido, o que deixaria de ser N:N.

### Chave primária, chave estrangeira e integridade referencial

* **PK (Primary Key):** é o "CPF" do registro, precisa ser único. Serve para identificar cada linha de forma exclusiva, sem ambiguidade. 
* **FK (Foreign Key):** é o "link" que aponta para a PK de outra tabela. Serve para ligar as tabelas. Em `albums`, a coluna `genre_id` aponta para `genres(id)`, e é assim que cada disco sabe a qual gênero pertence.

A integridade referencial é a garantia de que toda chave estrangeira aponte para um registro que existe. Por causa dela, o banco recusa inserir um disco com `genre_id` de um gênero que não existe (foi o erro que mostro nas evidências) e também recusa apagar um gênero que ainda tem discos ligados a ele, para nenhum disco ficar apontando para o nada.

### Normalização

A normalização organiza as tabelas para eliminar redundância e evitar anomalias de inserção, atualização e exclusão. A 1FN exige valores atômicos em cada campo, a 2FN exige que nenhum atributo dependa de apenas parte da chave composta e a 3FN exige que nenhum atributo dependa de outro atributo que não seja chave.

**Versão não normalizada.** Uma tabela de pedidos da loja, tudo junto:

| order_id | customer_name | customer_phone | albums | prices |
| --- | --- | --- | --- | --- |
| 1 | Ana | 11 99999-0000 | Abbey Road, Thriller | 120.00, 130.00 |
| 2 | Ana | 11 99999-0000 | Nevermind | 110.00 |

Os problemas dessa tabela são dois. As colunas `albums` e `prices` guardam vários valores no mesmo campo, e isso quebra a 1FN. E os dados da cliente se repetem em cada pedido, o que causa anomalias: se a Ana mudar de telefone, preciso alterar várias linhas (atualização); não consigo cadastrar uma cliente que ainda não fez pedido (inserção); e, se eu apagar o único pedido de uma cliente, perco os dados dela (exclusão).

**1FN (um valor por campo).** Cada disco do pedido passa a ter a sua própria linha, e a chave passa a ser composta (`order_id` + `album_id`):

| order_id | album_id | album_title | album_price | customer_name | customer_phone |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | Abbey Road | 120.00 | Ana | 11 99999-0000 |
| 1 | 6 | Thriller | 130.00 | Ana | 11 99999-0000 |
| 2 | 2 | Nevermind | 110.00 | Ana | 11 99999-0000 |

**2FN (nada depende de só parte da chave).** O nome e o telefone da cliente dependem só de `order_id`, e o título e o preço dependem só de `album_id`. Como cada um depende de apenas uma parte da chave composta, separo em tabelas:

* `orders` (`order_id`, `customer_name`, `customer_phone`)
* `albums` (`album_id`, `title`, `price`)
* `order_items` (`order_id`, `album_id`)

**3FN (nada depende de um atributo que não é chave).** Na tabela `orders`, o telefone depende do nome da cliente, e não do pedido. Separo os dados da cliente em outra tabela:

* `customers` (`id`, `name`, `phone`)
* `orders` (`id`, `customer_id`)
* `albums` (`id`, `title`, `artist`, `release_year`, `price`, `stock`, `genre_id`)
* `order_items` (`order_id`, `album_id`)

Agora cada informação existe em um lugar só: o telefone da Ana está em uma linha de `customers`, e mudar o número é alterar um registro. (As tabelas `customers`, `orders` e `order_items` são ilustrativas e não estão no banco do projeto.)

O mesmo raciocínio está no banco real. A tabela `albums` guarda só o `genre_id`, e não o nome do gênero. Se ela guardasse também o nome ("Rock"), esse nome dependeria do gênero e não do disco (fere a 3FN) e se repetiria em todos os discos de Rock, bastando um erro de digitação ("Rok") para o filtro quebrar. Por isso o nome fica em `genres`, escrito uma vez só.

### Tipos de dados

Tipos e restrições que aparecem no meu banco:

* INT - números inteiros
* VARCHAR(X) - texto de até X caracteres
* DECIMAL(p,s) - número com casas decimais exatas, usado para dinheiro
* PRIMARY KEY - chave primária
* FOREIGN KEY - chave estrangeira
* NOT NULL - campo obrigatório
* UNIQUE - não permite registros repetidos
* DEFAULT - valor usado quando nenhum é informado
* AUTO_INCREMENT - aumenta automaticamente (1, 2, 3)

O tipo de cada coluna do meu banco e o porquê:

* `genres.id` e `albums.id`: `INT AUTO_INCREMENT PRIMARY KEY`, número inteiro gerado pelo próprio banco, para identificar cada linha sem eu precisar informar.
* `genres.name`: `VARCHAR(50) NOT NULL UNIQUE`, nome curto do gênero, obrigatório. O `UNIQUE` impede dois gêneros com o mesmo nome.
* `albums.title`: `VARCHAR(100) NOT NULL`, o título é texto, de tamanho variável, e todo disco precisa ter um.
* `albums.artist`: `VARCHAR(100) NOT NULL`, o nome do artista é texto e também é obrigatório.
* `albums.release_year`: `INT NOT NULL`, guardo só o ano de lançamento, e um número inteiro basta (não preciso de uma data completa).
* `albums.price`: `DECIMAL(10,2) NOT NULL`, valor em reais com até 10 dígitos e 2 casas decimais.
* `albums.stock`: `INT NOT NULL DEFAULT 0`, a quantidade em estoque é um número inteiro, e começa em 0 quando nada é informado.
* `albums.genre_id`: `INT NOT NULL`, do mesmo tipo da PK que ele referencia (`genres.id`), o que é necessário para a chave estrangeira funcionar. É `NOT NULL` porque todo disco precisa ter um gênero.

Dinheiro usa `DECIMAL` e não `FLOAT` porque o `FLOAT` guarda um valor aproximado, em binário, e alguns números decimais (como 0,1) não podem ser representados com exatidão.

### MER x DER

O MER (Modelo Entidade-Relacionamento) é o modelo conceitual. Ele define os conceitos de entidades, atributos e relacionamentos, com a cardinalidade, de forma simples, sem tipos de dados e sem chaves estrangeiras. O DER (Diagrama Entidade-Relacionamento) é o modelo lógico: já mostra as tabelas, colunas, tipos, chaves primárias e estrangeiras. No projeto, o MER foi desenhado no brModelo, e o DER foi gerado pelo Reverse Engineer do MySQL Workbench a partir do banco criado.

A diferença aparece nos dois diagramas do meu projeto. No MER há as entidades `album` e `genre`, os atributos de cada uma e o relacionamento `has` com a cardinalidade (1,1) do lado do disco e (0,n) do lado do gênero, e a ligação entre eles é a própria linha do relacionamento. No DER aparecem as tabelas `genres` e `albums`, com os tipos (`VARCHAR(100)`, `DECIMAL(10,2)`), e a ligação virou a coluna `genre_id`, a chave estrangeira.

Os três níveis de modelagem:

* **Modelo conceitual:** no modelo conceitual a preocupação é identificar as entidades, atributos e relacionamentos do negócio, de forma simples e sem detalhes técnicos.
* **Modelo lógico:** no modelo lógico a preocupação é passar todo o conceito do modelo conceitual para versões em tabelas e seus relacionamentos, definindo atributos, chaves primárias e estrangeiras.
* **Modelo físico:** podemos observar a implementação de conceitos relacionados a tipo de dados, quantidade de caracteres, identificação das chaves primárias e estrangeiras, além das restrições de integridade, tudo definido de acordo com o SGBD escolhido. No projeto, o MySQL, em `database/schema.sql`.

## 2. Evidências

### MER

![MER](mer.png)

### DER

![DER](der.png)

### Resposta do curl em `/albums`

```
curl -i http://localhost:3000/albums

HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Date: Tue, 08 Dec 2026 04:38:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

[{"id":5,"title":"A Night at the Opera","artist":"Queen","releaseYear":1975,"price":135,"stock":6,"genreId":1,"genreName":"Rock"},{"id":1,"title":"Abbey Road","artist":"The Beatles","releaseYear":1969,"price":120,"stock":5,"genreId":1,"genreName":"Rock"},{"id":12,"title":"Coisas Naturais","artist":"Marina Sena","releaseYear":2023,"price":105,"stock":10,"genreId":4,"genreName":"MPB"},{"id":7,"title":"Equilibrivm","artist":"Anitta","releaseYear":2026,"price":100,"stock":9,"genreId":2,"genreName":"Pop"},{"id":8,"title":"Heaven Knows","artist":"PinkPantheress","releaseYear":2023,"price":90,"stock":7,"genreId":2,"genreName":"Pop"},{"id":10,"title":"IGOR","artist":"Tyler, the Creator","releaseYear":2019,"price":115,"stock":5,"genreId":3,"genreName":"Hip Hop"},{"id":4,"title":"Iowa","artist":"Slipknot","releaseYear":2001,"price":140,"stock":4,"genreId":1,"genreName":"Rock"},{"id":2,"title":"Nevermind","artist":"Nirvana","releaseYear":1991,"price":110,"stock":8,"genreId":1,"genreName":"Rock"},{"id":9,"title":"Poster Girl","artist":"Zara Larsson","releaseYear":2021,"price":95,"stock":8,"genreId":2,"genreName":"Pop"},{"id":3,"title":"The Dark Side of the Moon","artist":"Pink Floyd","releaseYear":1973,"price":150,"stock":3,"genreId":1,"genreName":"Rock"},{"id":11,"title":"The Marshall Mathers LP","artist":"Eminem","releaseYear":2000,"price":125,"stock":4,"genreId":3,"genreName":"Hip Hop"},{"id":6,"title":"Thriller","artist":"Michael Jackson","releaseYear":1982,"price":130,"stock":6,"genreId":2,"genreName":"Pop"}]
```

A resposta tem status 200 e lista os 12 discos em JSON, cada um com o nome do gênero (`genreName`), que vem do `INNER JOIN` entre `albums` e `genres`.

### Resposta do curl em `/albums?genre=1`

```
curl -i "http://localhost:3000/albums?genre=1"

HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Date: Tue, 08 Dec 2026 04:57:04 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

[{"id":5,"title":"A Night at the Opera","artist":"Queen","releaseYear":1975,"price":135,"stock":6,"genreId":1,"genreName":"Rock"},{"id":1,"title":"Abbey Road","artist":"The Beatles","releaseYear":1969,"price":120,"stock":5,"genreId":1,"genreName":"Rock"},{"id":4,"title":"Iowa","artist":"Slipknot","releaseYear":2001,"price":140,"stock":4,"genreId":1,"genreName":"Rock"},{"id":2,"title":"Nevermind","artist":"Nirvana","releaseYear":1991,"price":110,"stock":8,"genreId":1,"genreName":"Rock"},{"id":3,"title":"The Dark Side of the Moon","artist":"Pink Floyd","releaseYear":1973,"price":150,"stock":3,"genreId":1,"genreName":"Rock"}]
```

A resposta também tem status 200, mas só com os 5 discos do gênero 1 (Rock). O filtro usa o `?` (prepared statement), então o valor que vem da URL nunca é colado dentro do SQL.

### Erro de chave estrangeira inexistente

![Erro de chave estrangeira](fk-error.png)

O banco recusou o `INSERT` (erro 1452) porque a coluna `genre_id` é chave estrangeira de `genres(id)` e não existe gênero com `id` 99. Se aceitasse, o disco ficaria apontando para um registro que não existe, e a integridade referencial não permite isso.

## 3. Conclusão

Inicialmente eu já havia pensado em fazer algo relacionado a discos, porém, ao longo do semestre, fui mudando de ideia e pensei em fazer uma espécie de Letterboxd só que para jogos indies. Acabei voltando para a minha ideia original por conseguir montar as tabelas com mais facilidade para esse modelo de API.

Depois da pesquisa, também mudei o meu modelo. No MER, os dois lados do relacionamento estavam com cardinalidade `(0, n)`, o que representava um N:N, e passei a ter um 1:N, com `(1, 1)` do lado do disco, já que cada disco pertence a um único gênero. Com isso, a coluna `genre_id` surgiu na tabela `albums` como chave estrangeira, e ela só aparece no DER, não no MER. 

## Referências

```
ORACLE. MySQL 8.0 Reference Manual: Data Types. Disponível em: https://dev.mysql.com/doc/refman/8.0/en/data-types.html. Acesso em: 7 dez. 2026.
ORACLE. MySQL 8.0 Reference Manual: FOREIGN KEY Constraints. Disponível em: https://dev.mysql.com/doc/refman/8.0/en/create-table-foreign-keys.html. Acesso em: 7 dez. 2026.
ORACLE. MySQL Workbench Manual: Reverse Engineering. Disponível em: https://dev.mysql.com/doc/workbench/en/wb-reverse-engineering.html. Acesso em: 23 out. 2026.
SANTOS, Ozias Gonçalves dos. Banco de dados. São Paulo: Senac, 2026. Notas de aula.
```

## Declaração de uso de IA

```
ANTHROPIC. Claude (modelo utilizado: Claude Sonnet 5.5). Ferramenta de inteligência artificial generativa.
Data de uso: 23 out. 2026.
Finalidade: verificação e revisão de textos feitos em estudos sobre modelo conceitual, lógico e físico, MER/DER.
Arquivos impactados: docs/ado-2.md

ANTHROPIC. Claude (modelo utilizado: Claude Sonnet 5.5). Ferramenta de inteligência artificial generativa.
Data de uso: 6 dez. 2026.
Finalidade: orientação para a conexão com o MySQL e a rota GET /albums com INNER JOIN e filtro.
Arquivos impactados: src/config/db.js, src/server.js, src/routes.js, src/data.js
```