import { z } from 'zod';
import { sessionResponseSchema } from '@/schemas/session';

export const refreshTokenBodySchema = z.object({
    refresh_token: z.string().min(1).max(2048),
});

export const refreshTokenResponseSchema = sessionResponseSchema;
