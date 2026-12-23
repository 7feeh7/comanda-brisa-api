import type { z } from 'zod';
import type { createOrderBodySchema } from './CreateOrderSchema';

export type ICreateOrderRequestDTO = z.infer<typeof createOrderBodySchema>;
