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

1. Crie o arquivo de ambiente a partir do exemplo:

    ```bash
    cp .env.example .env
    ```

    Preencha as duas variáveis que vêm vazias: `JWT_SECRET`, com um valor aleatório de pelo menos 32 caracteres (o comando para gerar está no próprio arquivo), e `SEED_OWNER_PIN`, com o PIN de 6 dígitos do dono.

2. Suba o banco e a API:

    ```bash
    docker compose up
    ```

3. Em outro terminal, aplique as migrations e crie o estabelecimento, o dono e o cardápio de exemplo:

    ```bash
    docker compose exec api yarn migrate
    docker compose exec api yarn seed
    ```

4. Abra `http://localhost:3333/docs` e entre com `POST /login`, usando `SEED_OWNER_PHONE` e `SEED_OWNER_PIN`. Informe o `access_token` da resposta no campo de autenticação para testar as demais rotas.

As migrations são sempre manuais: rode `yarn migrate` de novo quando houver migration nova. O seed pode ser repetido sem duplicar nada, mas não altera o que já existe. O `.env` é lido ao criar o contêiner: depois de mudá-lo, rode `docker compose up` de novo. A API reinicia a cada alteração em `src/`. Depois de mudar o `package.json`, suba com `docker compose up --build`.

### API fora do Docker

Com Node.js 24 e yarn instalados, suba só o banco e rode a API na sua máquina:

```bash
yarn install
docker compose up -d db
yarn migrate
yarn seed
yarn start:dev
```

## Variáveis de ambiente

| Variável                 | Obrigatória | Padrão        | Descrição                                                                                     |
| ------------------------ | ----------- | ------------- | --------------------------------------------------------------------------------------------- |
| `CORS_ORIGIN`            | sim         | —             | Origens liberadas no CORS, separadas por vírgula, no formato `http(s)://host[:porta]`         |
| `DB_HOST`                | sim         | —             | Endereço do banco; dentro do Compose é sempre `db`                                            |
| `DB_PORT`                | sim         | —             | Porta do banco na sua máquina; o exemplo usa `5433` para não disputar a `5432`                |
| `DB_USER`                | sim         | —             | Usuário do banco                                                                              |
| `DB_PASSWORD`            | sim         | —             | Senha do banco                                                                                |
| `DB_NAME`                | sim         | —             | Nome do banco                                                                                 |
| `PORT`                   | não         | `3333`        | Porta do servidor fora do Docker; no Compose é sempre `3333`                                  |
| `NODE_ENV`               | não         | `development` | `development`, `test` ou `production`                                                         |
| `LOG_LEVEL`              | não         | `info`        | `fatal`, `error`, `warn`, `info`, `debug`, `trace` ou `silent`                                |
| `JWT_SECRET`             | sim         | —             | Segredo que assina os tokens, com pelo menos 32 caracteres; trocá-lo encerra todas as sessões |
| `JWT_EXPIRES_IN`         | não         | `15m`         | Validade do token de acesso                                                                   |
| `JWT_REFRESH_EXPIRES_IN` | não         | `7d`          | Validade do token de renovação                                                                |
| `LOGIN_MAX_ATTEMPTS`     | não         | `5`           | PINs errados até bloquear o login                                                             |
| `LOGIN_LOCK_MINUTES`     | não         | `15`          | Duração do bloqueio, em minutos                                                               |
| `SEED_*`                 | só no seed  | —             | Nome do estabelecimento e nome, telefone e PIN do dono criados por `yarn seed`                |

A API não sobe com variável inválida ou faltando, e a mensagem de erro diz qual é.

## Comandos

| Comando                                 | O que faz                                                  |
| --------------------------------------- | ---------------------------------------------------------- |
| `yarn start:dev`                        | Sobe o servidor e reinicia a cada alteração                |
| `yarn test`                             | Roda os testes unitários, sem banco                        |
| `yarn test:integration`                 | Roda os testes de integração, com o banco do Compose no ar |
| `yarn lint`                             | Confere lint, formatação e ordem dos imports               |
| `yarn typecheck`                        | Confere os tipos                                           |
| `yarn format`                           | Formata os arquivos                                        |
| `yarn owner:reset-pin <telefone> <PIN>` | Redefine o PIN de um dono e desbloqueia o login            |

O `owner:reset-pin` serve para o dono que esqueceu o PIN. O PIN digitado fica no histórico do terminal: troque-o depois em `PATCH /me/pin`.

Os comandos de migration e seed estão em [docs/database.md](docs/database.md).

## Estrutura

Cada caso de uso fica numa pasta em `src/useCases`, com controller, use case, schema, DTO, teste e composição. `src/useCases/CheckHealth` é o modelo de referência.

A arquitetura, as convenções e as specs do projeto estão na pasta `spec/` do workspace.
