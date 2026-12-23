import type { EmployeeRole } from '@/entities/Employee';

export interface IAccessTokenPayload {
    employeeId: string;
    establishmentId: string;
    role: EmployeeRole;
}

export type IRefreshTokenPayload = Omit<IAccessTokenPayload, 'role'>;

export interface ITokenProvider {
    readonly accessTokenExpiresInSeconds: number;
    generateAccessToken(payload: IAccessTokenPayload): string;
    generateRefreshToken(payload: IRefreshTokenPayload): string;
    /** Devolve `null` para token inválido, vencido ou de renovação. */
    verifyAccessToken(token: string): IAccessTokenPayload | null;
    /** Devolve `null` para token inválido, vencido ou de acesso. */
    verifyRefreshToken(token: string): IRefreshTokenPayload | null;
}
