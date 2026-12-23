import { employeeResponseSchema } from '@/schemas/employee';
import { idParamsSchema } from '@/schemas/fields';

export const getEmployeeParamsSchema = idParamsSchema;

export const getEmployeeResponseSchema = employeeResponseSchema;
