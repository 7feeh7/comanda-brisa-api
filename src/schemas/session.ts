import { z } from 'zod';
import { EMPLOYEE_ROLES } from '@/entities/Employee';

export const sessionResponseSchema = z.object({
    access_token: z.string(),
    refresh_token: z.string(),
    expires_in: z.number().describe('Validade do token de acesso, em segundos'),
    user: z.object({
        id: z.string(),
        name: z.string(),
        role: z.enum(EMPLOYEE_ROLES),
        establishmentId: z.string(),
    }),
});

export type ISessionResponse = z.infer<typeof sessionResponseSchema>;
