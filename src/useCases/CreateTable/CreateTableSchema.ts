import { z } from 'zod';
import { textSchema } from '@/schemas/fields';

export const createTableBodySchema = z.object({ identifier: textSchema(20) });
