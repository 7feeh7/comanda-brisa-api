import { describe, expect, it } from 'vitest';
import { resolveReportPeriod } from './resolveReportPeriod';

describe('resolveReportPeriod', () => {
    it('vai do início do primeiro dia ao fim do último, no fuso de São Paulo', () => {
        const period = resolveReportPeriod('2026-12-26', '2026-12-31');

        expect(period.start.toISOString()).toBe('2026-12-26T03:00:00.000Z');
        expect(period.endExclusive.toISOString()).toBe(
            '2027-01-01T03:00:00.000Z',
        );
    });

    it('separa 23:30 e 00:30 de São Paulo em dias diferentes', () => {
        const saturday = resolveReportPeriod('2026-12-26', '2026-12-26');
        const late = new Date('2026-12-26T23:30:00-03:00');
        const early = new Date('2026-12-27T00:30:00-03:00');

        expect(late >= saturday.start && late < saturday.endExclusive).toBe(
            true,
        );
        expect(early < saturday.endExclusive).toBe(false);
    });

    it('usa o deslocamento de cada data quando havia horário de verão', () => {
        const period = resolveReportPeriod('2018-12-01', '2018-12-01');

        expect(period.start.toISOString()).toBe('2018-12-01T02:00:00.000Z');
    });

    it('recusa data inicial depois da final', () => {
        expect(() => resolveReportPeriod('2026-12-02', '2026-12-01')).toThrow(
            'A data inicial deve ser anterior ou igual à data final',
        );
    });

    it('aceita 366 dias e recusa 367', () => {
        expect(() =>
            resolveReportPeriod('2026-01-01', '2027-01-01'),
        ).not.toThrow();
        expect(() => resolveReportPeriod('2026-01-01', '2027-01-02')).toThrow(
            'O período deve ter no máximo 366 dias',
        );
    });
});
