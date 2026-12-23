import type { z } from 'zod';
import type {
    listBillsQuerySchema,
    listBillsResponseSchema,
} from './ListBillsSchema';

export type IListBillsQueryDTO = z.infer<typeof listBillsQuerySchema>;
export type IListBillsResponseDTO = z.infer<typeof listBillsResponseSchema>;
