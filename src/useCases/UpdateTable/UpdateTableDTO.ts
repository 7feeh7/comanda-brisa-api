import type { z } from 'zod';
import type {
    updateTableBodySchema,
    updateTableParamsSchema,
} from './UpdateTableSchema';

export type IUpdateTableRequestDTO = z.infer<typeof updateTableBodySchema>;
export type IUpdateTableParamsDTO = z.infer<typeof updateTableParamsSchema>;
