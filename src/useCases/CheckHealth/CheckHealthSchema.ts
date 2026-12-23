import { z } from 'zod';

export const checkHealthResponseSchema = z.object({
    status: z.literal('ok'),
});
