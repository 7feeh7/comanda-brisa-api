import type { z } from 'zod';
import type { markOrderItemReadyParamsSchema } from './MarkOrderItemReadySchema';

export type IMarkOrderItemReadyParamsDTO = z.infer<
    typeof markOrderItemReadyParamsSchema
>;
