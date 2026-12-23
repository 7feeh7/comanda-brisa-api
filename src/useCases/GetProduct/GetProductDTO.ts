import type { z } from 'zod';
import type {
    getProductParamsSchema,
    getProductResponseSchema,
} from './GetProductSchema';

export type IGetProductParamsDTO = z.infer<typeof getProductParamsSchema>;
export type IGetProductResponseDTO = z.infer<typeof getProductResponseSchema>;
