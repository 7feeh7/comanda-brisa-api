import type { z } from 'zod';
import type {
    listTablesQuerySchema,
    listTablesResponseSchema,
} from './ListTablesSchema';

export type IListTablesQueryDTO = z.infer<typeof listTablesQuerySchema>;
export type IListTablesResponseDTO = z.infer<typeof listTablesResponseSchema>;
