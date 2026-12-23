import { z } from 'zod';
import { ORDER_ITEM_STATUSES } from '@/entities/OrderItem';
import { DESTINATIONS } from '@/entities/Product';
import { listQuerySchema } from '@/schemas/fields';

export const listOrderItemsQuerySchema = z.object({
    status: listQuerySchema(z.enum(ORDER_ITEM_STATUSES)).describe(
        'Um ou mais, separados por vírgula',
    ),
    destination: listQuerySchema(z.enum(DESTINATIONS)).describe(
        'Um ou mais, separados por vírgula',
    ),
    updatedSince: z.iso
        .datetime({ offset: true })
        .optional()
        .describe(
            'Só itens alterados depois desse momento. Use o maior updatedAt já recebido, menos alguns segundos, e descarte repetidos por id',
        ),
});

export const listOrderItemsResponseSchema = z.array(
    z.object({
        id: z.string(),
        orderId: z.string(),
        billId: z.string(),
        tableIdentifier: z.string(),
        waiterName: z.string(),
        productName: z.string(),
        variationName: z.string(),
        quantity: z.number(),
        note: z.string().nullable(),
        destination: z.enum(DESTINATIONS),
        status: z.enum(ORDER_ITEM_STATUSES),
        createdAt: z.string(),
        updatedAt: z.string(),
        preparingAt: z.string().nullable(),
        readyAt: z.string().nullable(),
        deliveredAt: z.string().nullable(),
        canceledAt: z.string().nullable(),
        cancellationReason: z.string().nullable(),
        canceledByName: z.string().nullable(),
    }),
);
