import { z } from 'zod';
import { BILL_STATUSES } from '@/entities/Bill';
import { PAYMENT_METHODS } from '@/entities/Payment';
import {
    employeeReferenceSchema,
    idParamsSchema,
    tableReferenceSchema,
} from '@/schemas/fields';
import { orderResponseSchema } from '@/schemas/order';

export const getBillParamsSchema = idParamsSchema;

export const getBillResponseSchema = z.object({
    id: z.string(),
    status: z.enum(BILL_STATUSES),
    table: tableReferenceSchema,
    waiter: employeeReferenceSchema,
    openedAt: z.string(),
    closedAt: z.string().nullable(),
    closedBy: employeeReferenceSchema.nullable(),
    consumption: z.number(),
    suggestedServiceFee: z.number(),
    paidAmount: z.number(),
    paidServiceFee: z.number(),
    remaining: z.number(),
    orders: z.array(orderResponseSchema),
    payments: z.array(
        z.object({
            id: z.string(),
            method: z.enum(PAYMENT_METHODS),
            amount: z.number(),
            serviceFee: z.number(),
            amountReceived: z.number().nullable(),
            changeAmount: z.number().nullable(),
            paidAt: z.string(),
            receivedBy: employeeReferenceSchema,
            canceledAt: z.string().nullable(),
            canceledBy: employeeReferenceSchema.nullable(),
        }),
    ),
});
