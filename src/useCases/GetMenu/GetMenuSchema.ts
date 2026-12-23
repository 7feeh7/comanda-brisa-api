import { z } from 'zod';
import { DESTINATIONS } from '@/entities/Product';

export const getMenuResponseSchema = z.array(
    z.object({
        id: z.string(),
        name: z.string(),
        products: z.array(
            z.object({
                id: z.string(),
                name: z.string(),
                description: z.string().nullable(),
                destination: z.enum(DESTINATIONS),
                imageUrl: z.string().nullable(),
                available: z.boolean(),
                variations: z.array(
                    z.object({
                        id: z.string(),
                        name: z.string(),
                        price: z.number(),
                    }),
                ),
            }),
        ),
    }),
);
