import type { Employee } from '@/entities/Employee';
import type { ITokenProvider } from '@/providers/ITokenProvider';
import type { ISessionResponse } from '@/schemas/session';

export function createSession(
    tokenProvider: ITokenProvider,
    { id, name, role, establishmentId }: Employee,
): ISessionResponse {
    const payload = { employeeId: id, establishmentId, role };

    return {
        access_token: tokenProvider.generateAccessToken(payload),
        refresh_token: tokenProvider.generateRefreshToken(payload),
        expires_in: tokenProvider.accessTokenExpiresInSeconds,
        user: { id, name, role, establishmentId },
    };
}
