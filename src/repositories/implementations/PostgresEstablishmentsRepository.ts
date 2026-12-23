import { Establishment } from '@/entities/Establishment';
import { centsToDatabaseText, databaseTextToCents } from '@/utils/money';
import type { IEstablishmentsRepository } from '../IEstablishmentsRepository';
import { PostgresRepository } from './PostgresRepository';

interface IEstablishmentRow {
    id: string;
    name: string;
    city: string | null;
    service_fee_percent: string;
    active: boolean;
}

export class PostgresEstablishmentsRepository
    extends PostgresRepository
    implements IEstablishmentsRepository
{
    async findById(id: string): Promise<Establishment | null> {
        const row = await this.connection<IEstablishmentRow>('establishments')
            .where({ id })
            .first();

        return row
            ? new Establishment(
                  {
                      name: row.name,
                      city: row.city,
                      serviceFeeBasisPoints: databaseTextToCents(
                          row.service_fee_percent,
                      ),
                      active: row.active,
                  },
                  row.id,
              )
            : null;
    }

    async update(establishment: Establishment): Promise<void> {
        await this.connection<IEstablishmentRow>('establishments')
            .where({ id: establishment.id })
            .update({
                name: establishment.name,
                city: establishment.city,
                service_fee_percent: centsToDatabaseText(
                    establishment.serviceFeeBasisPoints,
                ),
            });
    }

    // FOR NO KEY UPDATE: não bloqueia quem só referencia o estabelecimento por chave estrangeira.
    async lock(id: string): Promise<void> {
        await this.connection('establishments')
            .where({ id })
            .select('id')
            .forNoKeyUpdate();
    }
}
