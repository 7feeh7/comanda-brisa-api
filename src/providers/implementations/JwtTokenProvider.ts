import jwt, { type JwtPayload } from 'jsonwebtoken';
import { EMPLOYEE_ROLES, type EmployeeRole } from '@/entities/Employee';
import type {
    IAccessTokenPayload,
    IRefreshTokenPayload,
    ITokenProvider,
} from '../ITokenProvider';

const ALGORITHM = 'HS256';

type TokenType = 'access' | 'refresh';

export interface IJwtTokenProviderConfig {
    secret: string;
    accessTokenExpiresInSeconds: number;
    refreshTokenExpiresInSeconds: number;
}

function isEmployeeRole(value: unknown): value is EmployeeRole {
    return EMPLOYEE_ROLES.some((role) => role === value);
}

export class JwtTokenProvider implements ITokenProvider {
    constructor(private readonly config: IJwtTokenProviderConfig) {}

    get accessTokenExpiresInSeconds(): number {
        return this.config.accessTokenExpiresInSeconds;
    }

    generateAccessToken({
        employeeId,
        establishmentId,
        role,
    }: IAccessTokenPayload): string {
        return this.sign(
            employeeId,
            { type: 'access', establishmentId, role },
            this.config.accessTokenExpiresInSeconds,
        );
    }

    generateRefreshToken({
        employeeId,
        establishmentId,
    }: IRefreshTokenPayload): string {
        return this.sign(
            employeeId,
            { type: 'refresh', establishmentId },
            this.config.refreshTokenExpiresInSeconds,
        );
    }

    verifyAccessToken(token: string): IAccessTokenPayload | null {
        const claims = this.verify(token, 'access');

        if (!claims || !isEmployeeRole(claims.role)) {
            return null;
        }

        return {
            employeeId: claims.sub,
            establishmentId: claims.establishmentId,
            role: claims.role,
        };
    }

    verifyRefreshToken(token: string): IRefreshTokenPayload | null {
        const claims = this.verify(token, 'refresh');

        return claims
            ? {
                  employeeId: claims.sub,
                  establishmentId: claims.establishmentId,
              }
            : null;
    }

    private sign(
        subject: string,
        claims: { type: TokenType; [claim: string]: string },
        expiresIn: number,
    ): string {
        return jwt.sign(claims, this.config.secret, {
            subject,
            expiresIn,
            algorithm: ALGORITHM,
        });
    }

    private verify(
        token: string,
        type: TokenType,
    ): (JwtPayload & { sub: string }) | null {
        try {
            const claims = jwt.verify(token, this.config.secret, {
                algorithms: [ALGORITHM],
            });

            if (typeof claims === 'string' || claims.type !== type) {
                return null;
            }

            return claims.sub ? { ...claims, sub: claims.sub } : null;
        } catch (error) {
            if (error instanceof jwt.JsonWebTokenError) {
                return null;
            }

            throw error;
        }
    }
}
