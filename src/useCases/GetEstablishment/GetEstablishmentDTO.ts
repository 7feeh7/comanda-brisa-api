import type { z } from 'zod';
import type { getEstablishmentResponseSchema } from './GetEstablishmentSchema';

export type IGetEstablishmentResponseDTO = z.infer<
    typeof getEstablishmentResponseSchema
>;
