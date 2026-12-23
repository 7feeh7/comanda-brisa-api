import { env } from '@/config/env';
import { JwtTokenProvider } from './implementations/JwtTokenProvider';

export const tokenProvider = new JwtTokenProvider({
    secret: env.jwtSecret,
    accessTokenExpiresInSeconds: env.jwtExpiresInSeconds,
    refreshTokenExpiresInSeconds: env.jwtRefreshExpiresInSeconds,
});
