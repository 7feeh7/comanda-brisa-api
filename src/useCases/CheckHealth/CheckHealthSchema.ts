import { z } from 'zod';

export const checkHealthResponseSchema = z.object({
    status: z.literal('ok'),
    database: z.literal('ok'),
});

export const checkHealthUnavailableResponseSchema = z.object({
    message: z.string(),
});
