import type { z } from 'zod';
import type { getMenuResponseSchema } from './GetMenuSchema';

export type IGetMenuResponseDTO = z.infer<typeof getMenuResponseSchema>;
