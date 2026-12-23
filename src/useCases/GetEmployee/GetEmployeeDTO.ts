import type { z } from 'zod';
import type {
    getEmployeeParamsSchema,
    getEmployeeResponseSchema,
} from './GetEmployeeSchema';

export type IGetEmployeeParamsDTO = z.infer<typeof getEmployeeParamsSchema>;
export type IGetEmployeeResponseDTO = z.infer<typeof getEmployeeResponseSchema>;
