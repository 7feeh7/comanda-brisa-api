import type { Knex } from 'knex';
import { transactionContext } from '@/database/transactionContext';
import type { ITransactionProvider } from '../ITransactionProvider';

export class KnexTransactionProvider implements ITransactionProvider {
    constructor(private readonly connection: Knex) {}

    async runInTransaction<T>(work: () => Promise<T>): Promise<T> {
        if (transactionContext.getStore()) {
            return work();
        }

        return this.connection.transaction((transaction) =>
            transactionContext.run(transaction, work),
        );
    }
}
