import type { z } from 'zod';
import type { listCategoriesResponseSchema } from './ListCategoriesSchema';

export type IListCategoriesResponseDTO = z.infer<
    typeof listCategoriesResponseSchema
>;
