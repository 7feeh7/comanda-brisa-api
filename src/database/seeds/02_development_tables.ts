import type { Knex } from 'knex';
import { Table } from '@/entities/Table';
import { PostgresTablesRepository } from '@/repositories/implementations/PostgresTablesRepository';
import { SEED_ESTABLISHMENT_ID } from '../seedEstablishment';

const TABLE_IDENTIFIERS = ['1', '2', '3', '4', 'Guarda-sol 1'];

export async function seed(knex: Knex): Promise<void> {
    const establishmentId = SEED_ESTABLISHMENT_ID;
    const tablesRepository = new PostgresTablesRepository(knex);

    for (const identifier of TABLE_IDENTIFIERS) {
        const existing = await tablesRepository.findByIdentifier(
            identifier,
            establishmentId,
        );

        if (!existing) {
            await tablesRepository.save(
                new Table({ establishmentId, identifier }),
            );
        }
    }
}
