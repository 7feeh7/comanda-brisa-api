# comanda-brisa-api

API do Comanda Brisa: gestão de pedidos para barracas de praia, do lançamento pelo garçom até o preparo na cozinha e a entrega na mesa.

## Tecnologias

- Node.js 24 e TypeScript
- Fastify 5
- PostgreSQL 17 e Knex (query builder e migrations)
- Zod 4 (validação de entrada e tipagem das rotas)
- Swagger e Scalar (documentação em `/docs`)
- Pino (log)
- Vitest (testes) e Biome (lint e formatação)

## Como rodar

Só precisa de Docker:

1. Crie o arquivo de ambiente a partir do exemplo e ajuste se precisar:

    ```bash
    cp .env.example .env
    ```

2. Suba o banco e a API:

    ```bash
    docker compose up
    ```

3. Em outro terminal, aplique as migrations:

    ```bash
    docker compose exec api yarn migrate
    ```

4. Abra `http://localhost:3333/docs`.

As migrations são sempre manuais: rode o passo 3 de novo quando houver migration nova. A API reinicia a cada alteração em `src/`. Depois de mudar o `package.json`, suba com `docker compose up --build`.

### API fora do Docker

Com Node.js 24 e yarn instalados, suba só o banco e rode a API na sua máquina:

```bash
yarn install
docker compose up -d db
yarn migrate
yarn start:dev
```

## Variáveis de ambiente

| Variável      | Obrigatória | Padrão        | Descrição                                                                             |
| ------------- | ----------- | ------------- | ------------------------------------------------------------------------------------- |
| `CORS_ORIGIN` | sim         | —             | Origens liberadas no CORS, separadas por vírgula, no formato `http(s)://host[:porta]` |
| `DB_HOST`     | sim         | —             | Endereço do banco; dentro do Compose é sempre `db`                                    |
| `DB_PORT`     | sim         | —             | Porta do banco na sua máquina; o exemplo usa `5433` para não disputar a `5432`        |
| `DB_USER`     | sim         | —             | Usuário do banco                                                                      |
| `DB_PASSWORD` | sim         | —             | Senha do banco                                                                        |
| `DB_NAME`     | sim         | —             | Nome do banco                                                                         |
| `PORT`        | não         | `3333`        | Porta do servidor fora do Docker; no Compose é sempre `3333`                          |
| `NODE_ENV`    | não         | `development` | `development`, `test` ou `production`                                                 |
| `LOG_LEVEL`   | não         | `info`        | `fatal`, `error`, `warn`, `info`, `debug`, `trace` ou `silent`                        |

A API não sobe com variável inválida ou faltando, e a mensagem de erro diz qual é.

## Comandos

| Comando                 | O que faz                                                  |
| ----------------------- | ---------------------------------------------------------- |
| `yarn start:dev`        | Sobe o servidor e reinicia a cada alteração                |
| `yarn test`             | Roda os testes unitários, sem banco                        |
| `yarn test:integration` | Roda os testes de integração, com o banco do Compose no ar |
| `yarn lint`             | Confere lint, formatação e ordem dos imports               |
| `yarn typecheck`        | Confere os tipos                                           |
| `yarn format`           | Formata os arquivos                                        |

Os comandos de migration e seed estão em [docs/database.md](docs/database.md).

## Estrutura

Cada caso de uso fica numa pasta em `src/useCases`, com controller, use case, schema, DTO, teste e composição. `src/useCases/CheckHealth` é o modelo de referência.

A arquitetura, as convenções e as specs do projeto estão na pasta `spec/` do workspace.
