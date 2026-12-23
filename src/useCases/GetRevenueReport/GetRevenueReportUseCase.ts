import type {
    IClosedBillsTotal,
    IReportsRepository,
} from '@/repositories/IReportsRepository';
import { resolveReportPeriod } from '@/rules/resolveReportPeriod';
import { centsToAmount } from '@/utils/money';
import { sumCents, toRevenueResponse } from '@/utils/revenue';
import type {
    IGetRevenueReportQueryDTO,
    IGetRevenueReportResponseDTO,
} from './GetRevenueReportDTO';

function calculateAverageTicket({
    closedBills,
    amountCents,
}: IClosedBillsTotal): number {
    return closedBills === 0
        ? 0
        : centsToAmount(Math.round(amountCents / closedBills));
}

export class GetRevenueReportUseCase {
    constructor(private readonly reportsRepository: IReportsRepository) {}

    async execute({
        establishmentId,
        from,
        to,
        groupBy,
    }: IGetRevenueReportQueryDTO & {
        establishmentId: string;
    }): Promise<IGetRevenueReportResponseDTO> {
        const period = resolveReportPeriod(from, to);
        const [rows, closedBillsTotal] = await Promise.all([
            this.reportsRepository.revenueByPeriod(
                establishmentId,
                period,
                groupBy,
            ),
            this.reportsRepository.closedBillsTotal(establishmentId, period),
        ]);

        return {
            summary: {
                ...toRevenueResponse(sumCents(rows)),
                closedBills: closedBillsTotal.closedBills,
                averageTicket: calculateAverageTicket(closedBillsTotal),
            },
            rows: rows.map((row) => ({
                period: row.period,
                ...toRevenueResponse(row),
            })),
        };
    }
}
