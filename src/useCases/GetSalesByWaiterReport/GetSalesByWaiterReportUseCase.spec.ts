import { describe, expect, it } from 'vitest';
import type { IReportsRepository } from '@/repositories/IReportsRepository';
import { ESTABLISHMENT_ID } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { GetSalesByWaiterReportUseCase } from './GetSalesByWaiterReportUseCase';

describe('GetSalesByWaiterReportUseCase', () => {
    it('devolve o vendido por garçom em reais', async () => {
        const reports = mockOf<IReportsRepository>();
        reports.salesByWaiter.mockResolvedValue([
            {
                waiterId: 'garcom-1',
                waiterName: 'Ana',
                amountCents: 25050,
                serviceFeeCents: 2505,
                billsCount: 3,
            },
        ]);

        await expect(
            new GetSalesByWaiterReportUseCase(reports).execute({
                establishmentId: ESTABLISHMENT_ID,
                from: '2026-12-01',
                to: '2026-12-31',
            }),
        ).resolves.toEqual([
            {
                waiterId: 'garcom-1',
                waiterName: 'Ana',
                amount: 250.5,
                serviceFee: 25.05,
                billsCount: 3,
            },
        ]);
    });
});
