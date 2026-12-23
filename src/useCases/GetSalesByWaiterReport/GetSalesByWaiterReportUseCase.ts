import type { IReportsRepository } from '@/repositories/IReportsRepository';
import { resolveReportPeriod } from '@/rules/resolveReportPeriod';
import { centsToAmount } from '@/utils/money';
import type {
    IGetSalesByWaiterReportQueryDTO,
    IGetSalesByWaiterReportResponseDTO,
} from './GetSalesByWaiterReportDTO';

export class GetSalesByWaiterReportUseCase {
    constructor(private readonly reportsRepository: IReportsRepository) {}

    async execute({
        establishmentId,
        from,
        to,
    }: IGetSalesByWaiterReportQueryDTO & {
        establishmentId: string;
    }): Promise<IGetSalesByWaiterReportResponseDTO> {
        const rows = await this.reportsRepository.salesByWaiter(
            establishmentId,
            resolveReportPeriod(from, to),
        );

        return rows.map((row) => ({
            waiterId: row.waiterId,
            waiterName: row.waiterName,
            amount: centsToAmount(row.amountCents),
            serviceFee: centsToAmount(row.serviceFeeCents),
            billsCount: row.billsCount,
        }));
    }
}
