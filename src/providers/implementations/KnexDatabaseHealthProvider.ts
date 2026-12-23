import type { Knex } from 'knex';
import type { IDatabaseHealthProvider } from '../IDatabaseHealthProvider';

const QUERY_TIMEOUT_MS = 2000;

export class KnexDatabaseHealthProvider implements IDatabaseHealthProvider {
    constructor(private readonly connection: Knex) {}

    async ensureAvailable(): Promise<void> {
        await this.connection.raw('SELECT 1').timeout(QUERY_TIMEOUT_MS);
    }
}
