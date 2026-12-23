import type { IReportsRepository } from '@/repositories/IReportsRepository';
import { resolveReportPeriod } from '@/rules/resolveReportPeriod';
import { centsToAmount } from '@/utils/money';
import type {
    IGetBestSellersReportQueryDTO,
    IGetBestSellersReportResponseDTO,
} from './GetBestSellersReportDTO';

export class GetBestSellersReportUseCase {
    constructor(private readonly reportsRepository: IReportsRepository) {}

    async execute({
        establishmentId,
        from,
        to,
        limit,
    }: IGetBestSellersReportQueryDTO & {
        establishmentId: string;
    }): Promise<IGetBestSellersReportResponseDTO> {
        const rows = await this.reportsRepository.bestSellers(
            establishmentId,
            resolveReportPeriod(from, to),
            limit,
        );

        return rows.map((row) => ({
            productName: row.productName,
            quantity: row.quantity,
            revenue: centsToAmount(row.revenueCents),
        }));
    }
}
