import type { z } from 'zod';
import type {
    updateProductBodySchema,
    updateProductParamsSchema,
} from './UpdateProductSchema';

export type IUpdateProductRequestDTO = z.infer<typeof updateProductBodySchema>;
export type IUpdateProductParamsDTO = z.infer<typeof updateProductParamsSchema>;
