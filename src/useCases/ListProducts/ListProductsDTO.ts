import type { z } from 'zod';
import type {
    listProductsQuerySchema,
    listProductsResponseSchema,
} from './ListProductsSchema';

export type IListProductsQueryDTO = z.infer<typeof listProductsQuerySchema>;
export type IListProductsResponseDTO = z.infer<
    typeof listProductsResponseSchema
>;
