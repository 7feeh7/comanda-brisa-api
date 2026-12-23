import { describe, expect, it } from 'vitest';
import type { IReportsRepository } from '@/repositories/IReportsRepository';
import { ESTABLISHMENT_ID } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { getBestSellersReportQuerySchema } from './GetBestSellersReportSchema';
import { GetBestSellersReportUseCase } from './GetBestSellersReportUseCase';

const PERIOD = { from: '2026-12-01', to: '2026-12-01' };

describe('GetBestSellersReportUseCase', () => {
    it('repassa o limite e devolve a receita em reais', async () => {
        const reports = mockOf<IReportsRepository>();
        reports.bestSellers.mockResolvedValue([
            { productName: 'Skol 600ml', quantity: 12, revenueCents: 17988 },
        ]);

        const result = await new GetBestSellersReportUseCase(reports).execute({
            establishmentId: ESTABLISHMENT_ID,
            ...PERIOD,
            limit: 5,
        });

        expect(reports.bestSellers.mock.calls[0][2]).toBe(5);
        expect(result).toEqual([
            { productName: 'Skol 600ml', quantity: 12, revenue: 179.88 },
        ]);
    });

    it('usa limite 20 por padrão e aceita no máximo 100', () => {
        const parse = (limit?: string) =>
            getBestSellersReportQuerySchema.safeParse({ ...PERIOD, limit });

        expect(parse().data?.limit).toBe(20);
        expect(parse('100').data?.limit).toBe(100);
        expect(parse('101').success).toBe(false);
        expect(parse('0').success).toBe(false);
    });
});
