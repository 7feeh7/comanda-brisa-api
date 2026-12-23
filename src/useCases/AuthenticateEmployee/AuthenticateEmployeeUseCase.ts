import type { Employee } from '@/entities/Employee';
import { UnauthorizedError } from '@/errors/UnauthorizedError';
import type { IHashProvider } from '@/providers/IHashProvider';
import type { ITokenProvider } from '@/providers/ITokenProvider';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import { createSession } from '@/utils/createSession';
import type {
    IAuthenticateEmployeeRequestDTO,
    IAuthenticateEmployeeResponseDTO,
} from './AuthenticateEmployeeDTO';

const MINUTE_MS = 60_000;

export interface ILoginLockConfig {
    maxAttempts: number;
    lockMinutes: number;
}

function invalidCredentials(): UnauthorizedError {
    return new UnauthorizedError('Telefone ou PIN inválidos');
}

export class AuthenticateEmployeeUseCase {
    constructor(
        private readonly employeesRepository: IEmployeesRepository,
        private readonly establishmentsRepository: IEstablishmentsRepository,
        private readonly hashProvider: IHashProvider,
        private readonly tokenProvider: ITokenProvider,
        private readonly lockConfig: ILoginLockConfig,
    ) {}

    async execute({
        phone,
        pin,
    }: IAuthenticateEmployeeRequestDTO): Promise<IAuthenticateEmployeeResponseDTO> {
        const employee = await this.employeesRepository.findByPhone(phone);

        if (!employee) {
            return this.rejectWithoutCheckingPin(pin);
        }

        await this.checkPin(employee, pin);
        await this.ensureActive(employee);
        await this.employeesRepository.clearLoginAttempts(
            employee.id,
            employee.establishmentId,
        );

        return createSession(this.tokenProvider, employee);
    }

    private async checkPin(employee: Employee, pin: string): Promise<void> {
        const attempts = await this.employeesRepository.registerLoginAttempt(
            employee.id,
            employee.establishmentId,
            new Date(),
        );

        if (attempts === null) {
            return this.rejectWithoutCheckingPin(pin);
        }

        // Tentativas em paralelo podem passar do limite antes de o bloqueio ser gravado.
        const isWithinLimit = attempts <= this.lockConfig.maxAttempts;
        const matches = await this.hashProvider.compare(
            pin,
            isWithinLimit
                ? employee.pinHash
                : this.hashProvider.placeholderHash,
        );

        if (isWithinLimit && matches) {
            return;
        }

        if (attempts >= this.lockConfig.maxAttempts) {
            await this.employeesRepository.lockLogin(
                employee.id,
                employee.establishmentId,
                new Date(Date.now() + this.lockConfig.lockMinutes * MINUTE_MS),
            );
        }

        throw invalidCredentials();
    }

    // A comparação com o hash fixo iguala o tempo de resposta, que revelaria se o telefone está cadastrado.
    private async rejectWithoutCheckingPin(pin: string): Promise<never> {
        await this.hashProvider.compare(pin, this.hashProvider.placeholderHash);
        throw invalidCredentials();
    }

    private async ensureActive(employee: Employee): Promise<void> {
        const establishment = await this.establishmentsRepository.findById(
            employee.establishmentId,
        );

        if (!employee.active || !establishment?.active) {
            throw invalidCredentials();
        }
    }
}
