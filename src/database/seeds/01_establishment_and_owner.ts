import type { Knex } from 'knex';
import { loadSeedEnv } from '@/config/loadEnv';
import { Employee } from '@/entities/Employee';
import { BcryptHashProvider } from '@/providers/implementations/BcryptHashProvider';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { validatePin } from '@/rules/validatePin';
import { SEED_ESTABLISHMENT_ID } from '../seedEstablishment';

export async function seed(knex: Knex): Promise<void> {
    const { establishmentName, ownerName, ownerPhone, ownerPin } = loadSeedEnv(
        process.env,
    );

    validatePin(ownerPin, 'OWNER');

    const pinHash = await new BcryptHashProvider().hash(ownerPin);

    await knex.transaction(async (transaction) => {
        const employeesRepository = new PostgresEmployeesRepository(
            transaction,
        );

        const existing = await transaction('establishments')
            .where({ id: SEED_ESTABLISHMENT_ID })
            .first('id');

        if (existing) {
            return;
        }

        await transaction('establishments').insert({
            id: SEED_ESTABLISHMENT_ID,
            name: establishmentName,
        });
        await employeesRepository.save(
            new Employee({
                establishmentId: SEED_ESTABLISHMENT_ID,
                name: ownerName,
                phone: ownerPhone,
                pinHash,
                role: 'OWNER',
            }),
        );
    });
}
