import type { z } from 'zod';
import type { createTableBodySchema } from './CreateTableSchema';

export type ICreateTableRequestDTO = z.infer<typeof createTableBodySchema>;
