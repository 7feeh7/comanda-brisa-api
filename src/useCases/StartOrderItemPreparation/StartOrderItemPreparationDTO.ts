import type { z } from 'zod';
import type { startOrderItemPreparationParamsSchema } from './StartOrderItemPreparationSchema';

export type IStartOrderItemPreparationParamsDTO = z.infer<
    typeof startOrderItemPreparationParamsSchema
>;
