# comanda-brisa-api

API do Comanda Brisa: gestão de pedidos para barracas de praia, do lançamento pelo garçom até o preparo na cozinha e a entrega na mesa.

## Tecnologias

- Node.js 24 e TypeScript
- Fastify 5
- Zod 4 (validação de entrada e tipagem das rotas)
- Swagger e Scalar (documentação em `/docs`)
- Pino (log)
- Vitest (testes) e Biome (lint e formatação)

## Como rodar

1. Instale as dependências:

    ```bash
    yarn install
    ```

2. Crie o arquivo de ambiente a partir do exemplo e ajuste se precisar:

    ```bash
    cp .env.example .env
    ```

3. Suba o servidor:

    ```bash
    yarn start:dev
    ```

A API sobe em `http://localhost:3333`. A documentação das rotas fica em `http://localhost:3333/docs`.

## Variáveis de ambiente

| Variável      | Obrigatória | Padrão        | Descrição                                                                             |
| ------------- | ----------- | ------------- | ------------------------------------------------------------------------------------- |
| `CORS_ORIGIN` | sim         | —             | Origens liberadas no CORS, separadas por vírgula, no formato `http(s)://host[:porta]` |
| `PORT`        | não         | `3333`        | Porta do servidor                                                                     |
| `NODE_ENV`    | não         | `development` | `development`, `test` ou `production`                                                 |
| `LOG_LEVEL`   | não         | `info`        | `fatal`, `error`, `warn`, `info`, `debug`, `trace` ou `silent`                        |

A API não sobe com variável inválida ou faltando, e a mensagem de erro diz qual é.

## Comandos

| Comando          | O que faz                                    |
| ---------------- | -------------------------------------------- |
| `yarn start:dev` | Sobe o servidor e reinicia a cada alteração  |
| `yarn test`      | Roda os testes unitários                     |
| `yarn lint`      | Confere lint, formatação e ordem dos imports |
| `yarn typecheck` | Confere os tipos                             |
| `yarn format`    | Formata os arquivos                          |

## Estrutura

Cada caso de uso fica numa pasta em `src/useCases`, com controller, use case, schema, DTO, teste e composição. `src/useCases/CheckHealth` é o modelo de referência.

A arquitetura, as convenções e as specs do projeto estão na pasta `spec/` do workspace.
