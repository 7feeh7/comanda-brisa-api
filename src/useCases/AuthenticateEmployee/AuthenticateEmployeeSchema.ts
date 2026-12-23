import { z } from 'zod';
import { phoneSchema, pinSchema } from '@/schemas/fields';
import { sessionResponseSchema } from '@/schemas/session';

export const authenticateEmployeeBodySchema = z.object({
    phone: phoneSchema,
    pin: pinSchema,
});

export const authenticateEmployeeResponseSchema = sessionResponseSchema;
