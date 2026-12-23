import type { z } from 'zod';
import type {
    setTableActiveBodySchema,
    setTableActiveParamsSchema,
} from './SetTableActiveSchema';

export type ISetTableActiveRequestDTO = z.infer<
    typeof setTableActiveBodySchema
>;
export type ISetTableActiveParamsDTO = z.infer<
    typeof setTableActiveParamsSchema
>;
