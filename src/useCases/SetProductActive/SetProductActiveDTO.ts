import type { z } from 'zod';
import type {
    setProductActiveBodySchema,
    setProductActiveParamsSchema,
} from './SetProductActiveSchema';

export type ISetProductActiveRequestDTO = z.infer<
    typeof setProductActiveBodySchema
>;
export type ISetProductActiveParamsDTO = z.infer<
    typeof setProductActiveParamsSchema
>;
