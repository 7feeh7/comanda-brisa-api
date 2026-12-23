import type { z } from 'zod';
import type { createProductBodySchema } from './CreateProductSchema';

export type ICreateProductRequestDTO = z.infer<typeof createProductBodySchema>;
