import type { z } from 'zod';
import type {
    resetEmployeePinBodySchema,
    resetEmployeePinParamsSchema,
} from './ResetEmployeePinSchema';

export type IResetEmployeePinRequestDTO = z.infer<
    typeof resetEmployeePinBodySchema
>;
export type IResetEmployeePinParamsDTO = z.infer<
    typeof resetEmployeePinParamsSchema
>;
