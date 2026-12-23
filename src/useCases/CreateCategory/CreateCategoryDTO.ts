import type { z } from 'zod';
import type { createCategoryBodySchema } from './CreateCategorySchema';

export type ICreateCategoryRequestDTO = z.infer<
    typeof createCategoryBodySchema
>;
