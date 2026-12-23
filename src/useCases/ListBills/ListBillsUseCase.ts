import type { IBillsRepository } from '@/repositories/IBillsRepository';
import { centsToAmount } from '@/utils/money';
import type { IListBillsQueryDTO, IListBillsResponseDTO } from './ListBillsDTO';

export class ListBillsUseCase {
    constructor(private readonly billsRepository: IBillsRepository) {}

    async execute({
        establishmentId,
        status,
        tableId,
    }: IListBillsQueryDTO & {
        establishmentId: string;
    }): Promise<IListBillsResponseDTO> {
        const summaries = await this.billsRepository.list(establishmentId, {
            status,
            tableId,
        });

        return summaries.map((summary) => ({
            id: summary.bill.id,
            status: summary.bill.status,
            table: summary.table,
            waiter: summary.waiter,
            openedAt: summary.bill.openedAt.toISOString(),
            consumption: centsToAmount(summary.consumptionCents),
            undeliveredItems: summary.undeliveredItems,
        }));
    }
}
