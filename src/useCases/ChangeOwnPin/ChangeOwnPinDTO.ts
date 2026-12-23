import type { z } from 'zod';
import type { changeOwnPinBodySchema } from './ChangeOwnPinSchema';

export type IChangeOwnPinRequestDTO = z.infer<typeof changeOwnPinBodySchema>;
