import type { z } from 'zod';
import type {
    refreshTokenBodySchema,
    refreshTokenResponseSchema,
} from './RefreshTokenSchema';

export type IRefreshTokenRequestDTO = z.infer<typeof refreshTokenBodySchema>;
export type IRefreshTokenResponseDTO = z.infer<
    typeof refreshTokenResponseSchema
>;
