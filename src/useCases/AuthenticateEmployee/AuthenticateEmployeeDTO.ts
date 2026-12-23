import type { z } from 'zod';
import type {
    authenticateEmployeeBodySchema,
    authenticateEmployeeResponseSchema,
} from './AuthenticateEmployeeSchema';

export type IAuthenticateEmployeeRequestDTO = z.infer<
    typeof authenticateEmployeeBodySchema
>;
export type IAuthenticateEmployeeResponseDTO = z.infer<
    typeof authenticateEmployeeResponseSchema
>;
