import { z } from 'zod';
import { booleanQuerySchema } from '@/schemas/fields';

export const listTablesQuerySchema = z.object({
    includeInactive: booleanQuerySchema
        .optional()
        .describe('Só vale para o dono'),
});

export const listTablesResponseSchema = z.array(
    z.object({
        id: z.string(),
        identifier: z.string(),
        active: z.boolean(),
        openBillId: z.string().nullable(),
    }),
);
