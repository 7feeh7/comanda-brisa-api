import type { z } from 'zod';
import type { cancelPaymentParamsSchema } from './CancelPaymentSchema';

export type ICancelPaymentParamsDTO = z.infer<typeof cancelPaymentParamsSchema>;
