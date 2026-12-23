import { z } from 'zod';

export const getEstablishmentResponseSchema = z.object({
    id: z.string(),
    name: z.string(),
    city: z.string().nullable(),
    serviceFeePercent: z.number(),
});
