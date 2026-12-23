import type { z } from 'zod';
import type { createEmployeeBodySchema } from './CreateEmployeeSchema';

export type ICreateEmployeeRequestDTO = z.infer<
    typeof createEmployeeBodySchema
>;
