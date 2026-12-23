import { describe, expect, it } from 'vitest';
import type { IReportsRepository } from '@/repositories/IReportsRepository';
import { ESTABLISHMENT_ID } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { GetPaymentMethodsReportUseCase } from './GetPaymentMethodsReportUseCase';

describe('GetPaymentMethodsReportUseCase', () => {
    it('devolve consumo, taxa, total e quantidade por forma de pagamento', async () => {
        const reports = mockOf<IReportsRepository>();
        reports.paymentMethods.mockResolvedValue([
            {
                method: 'PIX',
                amountCents: 6000,
                serviceFeeCents: 600,
                count: 2,
            },
        ]);

        await expect(
            new GetPaymentMethodsReportUseCase(reports).execute({
                establishmentId: ESTABLISHMENT_ID,
                from: '2026-12-01',
                to: '2026-12-01',
            }),
        ).resolves.toEqual([
            { method: 'PIX', amount: 60, serviceFee: 6, total: 66, count: 2 },
        ]);
    });
});
