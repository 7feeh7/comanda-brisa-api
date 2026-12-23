import type { Knex } from 'knex';
import { describe, expect, it } from 'vitest';
import { transactionContext } from '@/database/transactionContext';
import { PostgresRepository } from './PostgresRepository';

class ExampleRepository extends PostgresRepository {
    currentConnection(): Knex {
        return this.connection;
    }
}

const knexConnection = { name: 'conexão' } as unknown as Knex;

function makeTransaction(name: string): Knex.Transaction {
    return { name } as unknown as Knex.Transaction;
}

describe('PostgresRepository', () => {
    it('usa a conexão recebida quando não há transação ativa', () => {
        const sut = new ExampleRepository(knexConnection);

        expect(sut.currentConnection()).toBe(knexConnection);
    });

    it('usa a transação ativa, inclusive depois de uma espera assíncrona, e volta à conexão no fim', async () => {
        const sut = new ExampleRepository(knexConnection);
        const transaction = makeTransaction('transação');

        await transactionContext.run(transaction, async () => {
            await Promise.resolve();
            expect(sut.currentConnection()).toBe(transaction);
        });

        expect(sut.currentConnection()).toBe(knexConnection);
    });

    it('não mistura transações de operações simultâneas', async () => {
        const sut = new ExampleRepository(knexConnection);
        const first = makeTransaction('primeira');
        const second = makeTransaction('segunda');

        async function connectionInside(
            transaction: Knex.Transaction,
        ): Promise<Knex> {
            return transactionContext.run(transaction, async () => {
                await new Promise((resolve) => setImmediate(resolve));
                return sut.currentConnection();
            });
        }

        const [firstUsed, secondUsed] = await Promise.all([
            connectionInside(first),
            connectionInside(second),
        ]);

        expect(firstUsed).toBe(first);
        expect(secondUsed).toBe(second);
    });
});
