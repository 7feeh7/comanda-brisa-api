import type { z } from 'zod';
import type { closeBillParamsSchema } from './CloseBillSchema';

export type ICloseBillParamsDTO = z.infer<typeof closeBillParamsSchema>;
