import type { z } from 'zod';
import type {
    listEmployeesQuerySchema,
    listEmployeesResponseSchema,
} from './ListEmployeesSchema';

export type IListEmployeesQueryDTO = z.infer<typeof listEmployeesQuerySchema>;
export type IListEmployeesResponseDTO = z.infer<
    typeof listEmployeesResponseSchema
>;
