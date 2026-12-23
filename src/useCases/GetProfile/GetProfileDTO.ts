import type { z } from 'zod';
import type { getProfileResponseSchema } from './GetProfileSchema';

export type IGetProfileResponseDTO = z.infer<typeof getProfileResponseSchema>;
