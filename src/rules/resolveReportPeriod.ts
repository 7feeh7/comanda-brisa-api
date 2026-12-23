import { ValidationError } from '@/errors/ValidationError';

export const REPORT_TIME_ZONE = 'America/Sao_Paulo';

const MAX_PERIOD_DAYS = 366;
const DAY_MS = 24 * 60 * 60 * 1000;

const offsetFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: REPORT_TIME_ZONE,
    timeZoneName: 'longOffset',
});

export interface IReportPeriod {
    start: Date;
    endExclusive: Date;
}

function startOfLocalDay(date: string): Date {
    const offset = offsetFormatter
        .formatToParts(new Date(`${date}T12:00:00Z`))
        .find((part) => part.type === 'timeZoneName')
        ?.value.replace('GMT', '');

    return new Date(`${date}T00:00:00${offset}`);
}

function nextDay(date: string): string {
    return new Date(Date.parse(date) + DAY_MS).toISOString().slice(0, 10);
}

export function resolveReportPeriod(from: string, to: string): IReportPeriod {
    const days = (Date.parse(to) - Date.parse(from)) / DAY_MS + 1;

    if (days < 1) {
        throw new ValidationError(
            'A data inicial deve ser anterior ou igual à data final',
        );
    }

    if (days > MAX_PERIOD_DAYS) {
        throw new ValidationError(
            `O período deve ter no máximo ${MAX_PERIOD_DAYS} dias`,
        );
    }

    return {
        start: startOfLocalDay(from),
        endExclusive: startOfLocalDay(nextDay(to)),
    };
}
