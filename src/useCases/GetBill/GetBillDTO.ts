import type { z } from 'zod';
import type {
    getBillParamsSchema,
    getBillResponseSchema,
} from './GetBillSchema';

export type IGetBillParamsDTO = z.infer<typeof getBillParamsSchema>;
export type IGetBillResponseDTO = z.infer<typeof getBillResponseSchema>;
