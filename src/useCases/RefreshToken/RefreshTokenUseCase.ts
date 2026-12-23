import { UnauthorizedError } from '@/errors/UnauthorizedError';
import type { ITokenProvider } from '@/providers/ITokenProvider';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import { createSession } from '@/utils/createSession';
import type {
    IRefreshTokenRequestDTO,
    IRefreshTokenResponseDTO,
} from './RefreshTokenDTO';

function invalidSession(): UnauthorizedError {
    return new UnauthorizedError('Sessão inválida ou vencida');
}

export class RefreshTokenUseCase {
    constructor(
        private readonly employeesRepository: IEmployeesRepository,
        private readonly establishmentsRepository: IEstablishmentsRepository,
        private readonly tokenProvider: ITokenProvider,
    ) {}

    async execute({
        refresh_token: refreshToken,
    }: IRefreshTokenRequestDTO): Promise<IRefreshTokenResponseDTO> {
        const payload = this.tokenProvider.verifyRefreshToken(refreshToken);

        if (!payload) {
            throw invalidSession();
        }

        const employee = await this.employeesRepository.findById(
            payload.employeeId,
            payload.establishmentId,
        );
        const establishment = await this.establishmentsRepository.findById(
            payload.establishmentId,
        );

        if (!employee?.active || !establishment?.active) {
            throw invalidSession();
        }

        return createSession(this.tokenProvider, employee);
    }
}
