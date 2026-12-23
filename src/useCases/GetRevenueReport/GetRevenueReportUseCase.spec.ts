import { describe, expect, it } from 'vitest';
import type { IReportsRepository } from '@/repositories/IReportsRepository';
import { ESTABLISHMENT_ID } from '@/tests/factories';
import { mockOf } from '@/tests/mocks';
import { GetRevenueReportUseCase } from './GetRevenueReportUseCase';

const INPUT = {
    establishmentId: ESTABLISHMENT_ID,
    from: '2026-12-01',
    to: '2026-12-31',
    groupBy: 'day',
} as const;

function setup() {
    const reports = mockOf<IReportsRepository>();
    reports.revenueByPeriod.mockResolvedValue([]);
    reports.closedBillsTotal.mockResolvedValue({
        closedBills: 0,
        amountCents: 0,
    });

    return { reports, sut: new GetRevenueReportUseCase(reports) };
}

describe('GetRevenueReportUseCase', () => {
    it('soma o período e calcula o ticket médio das comandas fechadas', async () => {
        const { sut, reports } = setup();
        reports.revenueByPeriod.mockResolvedValue([
            { period: '2026-12-01', amountCents: 10010, serviceFeeCents: 1001 },
            { period: '2026-12-02', amountCents: 5000, serviceFeeCents: 0 },
        ]);
        reports.closedBillsTotal.mockResolvedValue({
            closedBills: 3,
            amountCents: 10000,
        });

        await expect(sut.execute(INPUT)).resolves.toEqual({
            summary: {
                amount: 150.1,
                serviceFee: 10.01,
                total: 160.11,
                closedBills: 3,
                averageTicket: 33.33,
            },
            rows: [
                {
                    period: '2026-12-01',
                    amount: 100.1,
                    serviceFee: 10.01,
                    total: 110.11,
                },
                { period: '2026-12-02', amount: 50, serviceFee: 0, total: 50 },
            ],
        });
    });

    it.each(['day', 'month'] as const)(
        'consulta agrupando por %s, no período em UTC',
        async (groupBy) => {
            const { sut, reports } = setup();

            await sut.execute({ ...INPUT, groupBy });

            expect(reports.revenueByPeriod).toHaveBeenCalledWith(
                ESTABLISHMENT_ID,
                {
                    start: new Date('2026-12-01T03:00:00Z'),
                    endExclusive: new Date('2027-01-01T03:00:00Z'),
                },
                groupBy,
            );
        },
    );

    it('devolve ticket médio zero sem comanda fechada', async () => {
        const { summary } = await setup().sut.execute(INPUT);

        expect(summary.averageTicket).toBe(0);
    });

    it('recusa período inválido sem consultar o banco', async () => {
        const { sut, reports } = setup();

        await expect(
            sut.execute({ ...INPUT, from: '2027-01-01' }),
        ).rejects.toThrow('A data inicial deve ser anterior');
        expect(reports.revenueByPeriod).not.toHaveBeenCalled();
    });
});
