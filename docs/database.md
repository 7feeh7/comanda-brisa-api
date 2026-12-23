# Banco de dados

PostgreSQL 17, com Knex como query builder e ferramenta de migrations. A configuração fica em `src/database/knexfile.ts` e lê as variáveis `DB_*`.

## Comandos

Rodam na sua máquina, com o `.env` criado e o banco no ar (`docker compose up -d db`).

| Comando                                 | O que faz                                       |
| --------------------------------------- | ----------------------------------------------- |
| `yarn migrate`                          | Aplica as migrations pendentes                  |
| `yarn migrate:make create_tables_table` | Cria uma migration em `src/database/migrations` |
| `yarn migrate:rollback`                 | Desfaz o último lote de migrations              |
| `yarn seed`                             | Roda os seeds de `src/database/seeds`           |

Sem Node instalado, rode o mesmo comando dentro do contêiner: `docker compose exec api yarn migrate`.

As migrations são sempre manuais: `docker compose up` sobe o banco e a API, mas não aplica nenhuma. Rode `yarn migrate` depois de criar o banco e sempre que houver migration nova.

## Regras de migration

- Uma migration por tabela, sempre com `down`.
- O `down` desfaz exatamente o que o `up` fez. Confira com `yarn migrate`, `yarn migrate:rollback` e `yarn migrate` de novo.
- Migration que já foi para a `main` não é editada: a correção entra numa migration nova.
- O arquivo gerado pelo Knex não segue a formatação do projeto. Rode `yarn format` depois de preenchê-lo.

## Coluna `updated_at`

A função `set_updated_at()` grava a data da alteração. Toda tabela com `updated_at` cria o próprio gatilho na sua migration:

```sql
CREATE TRIGGER set_tables_updated_at
BEFORE UPDATE ON tables
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

O gatilho some junto com a tabela, então o `down` só precisa do `dropTable`.

## Repositórios e transação

Repositório PostgreSQL herda de `PostgresRepository` e usa `this.connection`. Dentro de uma transação aberta em `transactionContext`, `this.connection` é a transação; fora dela, é a conexão comum.

## Seeds

- `01_establishment_and_owner`: cria o estabelecimento e o dono a partir das variáveis `SEED_*`.
- `02_development_tables` e `03_development_menu`: mesas e cardápio de exemplo.

O estabelecimento do seed tem id fixo (`src/database/seedEstablishment.ts`), então rodar de novo não duplica nada, mesmo que o dono troque de telefone.

## Dados locais

Os dados ficam no volume `db-data`. `docker compose down` mantém o volume; `docker compose down -v` apaga tudo.

`DB_USER`, `DB_PASSWORD` e `DB_NAME` só valem na criação do volume. Para trocá-los depois, apague o volume com `docker compose down -v`.
