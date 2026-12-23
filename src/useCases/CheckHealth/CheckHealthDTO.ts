import type { z } from 'zod';
import type { checkHealthResponseSchema } from './CheckHealthSchema';

export type ICheckHealthResponseDTO = z.infer<typeof checkHealthResponseSchema>;
