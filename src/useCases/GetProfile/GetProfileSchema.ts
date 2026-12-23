import { z } from 'zod';
import { EMPLOYEE_ROLES } from '@/entities/Employee';

export const getProfileResponseSchema = z.object({
    id: z.string(),
    name: z.string(),
    phone: z.string(),
    role: z.enum(EMPLOYEE_ROLES),
    establishment: z.object({ id: z.string(), name: z.string() }),
});
