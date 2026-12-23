import { z } from 'zod';
import { pinSchema } from '@/schemas/fields';

export const changeOwnPinBodySchema = z.object({
    currentPin: pinSchema,
    newPin: pinSchema,
});
