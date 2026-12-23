import type { IReportsRepository } from '@/repositories/IReportsRepository';
import { resolveReportPeriod } from '@/rules/resolveReportPeriod';
import { toRevenueResponse } from '@/utils/revenue';
import type {
    IGetPaymentMethodsReportQueryDTO,
    IGetPaymentMethodsReportResponseDTO,
} from './GetPaymentMethodsReportDTO';

export class GetPaymentMethodsReportUseCase {
    constructor(private readonly reportsRepository: IReportsRepository) {}

    async execute({
        establishmentId,
        from,
        to,
    }: IGetPaymentMethodsReportQueryDTO & {
        establishmentId: string;
    }): Promise<IGetPaymentMethodsReportResponseDTO> {
        const rows = await this.reportsRepository.paymentMethods(
            establishmentId,
            resolveReportPeriod(from, to),
        );

        return rows.map((row) => ({
            method: row.method,
            ...toRevenueResponse(row),
            count: row.count,
        }));
    }
}
