import type { Knex } from 'knex';
import { transactionContext } from '@/database/transactionContext';

export abstract class PostgresRepository {
    constructor(private readonly knexConnection: Knex) {}

    protected get connection(): Knex {
        return transactionContext.getStore() ?? this.knexConnection;
    }
}
