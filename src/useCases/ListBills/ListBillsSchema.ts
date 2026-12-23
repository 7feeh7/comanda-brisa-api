import { z } from 'zod';
import { BILL_STATUSES } from '@/entities/Bill';
import {
    employeeReferenceSchema,
    tableReferenceSchema,
    uuidSchema,
} from '@/schemas/fields';

export const listBillsQuerySchema = z.object({
    status: z.enum(BILL_STATUSES).default('OPEN'),
    tableId: uuidSchema.optional(),
});

export const listBillsResponseSchema = z
    .array(
        z.object({
            id: z.string(),
            status: z.enum(BILL_STATUSES),
            table: tableReferenceSchema,
            waiter: employeeReferenceSchema,
            openedAt: z.string(),
            consumption: z.number(),
            undeliveredItems: z.number(),
        }),
    )
    .describe('As 200 comandas mais recentes que atendem aos filtros');
