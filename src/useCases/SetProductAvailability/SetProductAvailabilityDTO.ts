import type { z } from 'zod';
import type {
    setProductAvailabilityBodySchema,
    setProductAvailabilityParamsSchema,
} from './SetProductAvailabilitySchema';

export type ISetProductAvailabilityRequestDTO = z.infer<
    typeof setProductAvailabilityBodySchema
>;
export type ISetProductAvailabilityParamsDTO = z.infer<
    typeof setProductAvailabilityParamsSchema
>;
