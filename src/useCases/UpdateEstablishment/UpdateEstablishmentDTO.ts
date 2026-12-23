import type { z } from 'zod';
import type { updateEstablishmentBodySchema } from './UpdateEstablishmentSchema';

export type IUpdateEstablishmentRequestDTO = z.infer<
    typeof updateEstablishmentBodySchema
>;
