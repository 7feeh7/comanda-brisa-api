import { z } from 'zod';
import { idParamsSchema, pinSchema } from '@/schemas/fields';

export const resetEmployeePinParamsSchema = idParamsSchema;

export const resetEmployeePinBodySchema = z.object({ pin: pinSchema });
