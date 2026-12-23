import { z } from 'zod';

export const listCategoriesResponseSchema = z.array(
    z.object({
        id: z.string(),
        name: z.string(),
        sortOrder: z.number(),
        active: z.boolean(),
    }),
);
