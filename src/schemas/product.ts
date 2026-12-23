import { z } from 'zod';
import { DESTINATIONS } from '@/entities/Product';
import { moneySchema, textSchema, uuidSchema } from './fields';

export const variationBodySchema = z.object({
    name: textSchema(60),
    price: moneySchema.nullish(),
});

export const productBodySchema = z.object({
    categoryId: uuidSchema,
    name: textSchema(120),
    description: textSchema(500).nullish(),
    destination: z.enum(DESTINATIONS),
    imageUrl: z
        .url({ protocol: /^https?$/ })
        .max(2048)
        .nullish(),
});

export const productResponseSchema = z.object({
    id: z.string(),
    categoryId: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    destination: z.enum(DESTINATIONS),
    imageUrl: z.string().nullable(),
    available: z.boolean(),
    active: z.boolean(),
    variations: z.array(
        z.object({
            id: z.string(),
            name: z.string(),
            price: z.number().nullable(),
            active: z.boolean(),
        }),
    ),
});

export type IProductResponse = z.infer<typeof productResponseSchema>;
