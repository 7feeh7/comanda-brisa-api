import type { z } from 'zod';
import type {
    updateEmployeeBodySchema,
    updateEmployeeParamsSchema,
} from './UpdateEmployeeSchema';

export type IUpdateEmployeeRequestDTO = z.infer<
    typeof updateEmployeeBodySchema
>;
export type IUpdateEmployeeParamsDTO = z.infer<
    typeof updateEmployeeParamsSchema
>;
