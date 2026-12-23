import { z } from 'zod';
import { idParamsSchema, textSchema } from '@/schemas/fields';

export const updateTableParamsSchema = idParamsSchema;

export const updateTableBodySchema = z.object({ identifier: textSchema(20) });
