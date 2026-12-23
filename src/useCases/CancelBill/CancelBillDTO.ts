import type { z } from 'zod';
import type { cancelBillParamsSchema } from './CancelBillSchema';

export type ICancelBillParamsDTO = z.infer<typeof cancelBillParamsSchema>;
