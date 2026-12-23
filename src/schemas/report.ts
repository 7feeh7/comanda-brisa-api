import { z } from 'zod';

const FIRST_REPORT_DATE = '2000-01-01';
const LAST_REPORT_DATE = '2099-12-31';

const reportDateSchema = z.iso
    .date()
    .refine(
        (date) => date >= FIRST_REPORT_DATE && date <= LAST_REPORT_DATE,
        `deve estar entre ${FIRST_REPORT_DATE} e ${LAST_REPORT_DATE}`,
    );

export const reportPeriodQuerySchema = z.object({
    from: reportDateSchema,
    to: reportDateSchema,
});
