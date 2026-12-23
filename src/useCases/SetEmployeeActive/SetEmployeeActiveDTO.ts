import type { z } from 'zod';
import type {
    setEmployeeActiveBodySchema,
    setEmployeeActiveParamsSchema,
} from './SetEmployeeActiveSchema';

export type ISetEmployeeActiveRequestDTO = z.infer<
    typeof setEmployeeActiveBodySchema
>;
export type ISetEmployeeActiveParamsDTO = z.infer<
    typeof setEmployeeActiveParamsSchema
>;
