import { z } from 'zod';
import { decimalSchema, textSchema } from '@/schemas/fields';

export const updateEstablishmentBodySchema = z.object({
    name: textSchema(120),
    city: textSchema(120).nullish(),
    serviceFeePercent: decimalSchema(100).min(0),
});
