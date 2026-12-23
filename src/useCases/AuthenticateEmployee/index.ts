import { env } from '@/config/env';
import { connection } from '@/database/connection';
import { BcryptHashProvider } from '@/providers/implementations/BcryptHashProvider';
import { tokenProvider } from '@/providers/tokenProvider';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { PostgresEstablishmentsRepository } from '@/repositories/implementations/PostgresEstablishmentsRepository';
import { AuthenticateEmployeeController } from './AuthenticateEmployeeController';
import { AuthenticateEmployeeUseCase } from './AuthenticateEmployeeUseCase';

const postgresEmployeesRepository = new PostgresEmployeesRepository(connection);
const postgresEstablishmentsRepository = new PostgresEstablishmentsRepository(
    connection,
);
const bcryptHashProvider = new BcryptHashProvider();
const authenticateEmployeeUseCase = new AuthenticateEmployeeUseCase(
    postgresEmployeesRepository,
    postgresEstablishmentsRepository,
    bcryptHashProvider,
    tokenProvider,
    { maxAttempts: env.loginMaxAttempts, lockMinutes: env.loginLockMinutes },
);
const authenticateEmployeeController = new AuthenticateEmployeeController(
    authenticateEmployeeUseCase,
);

export { authenticateEmployeeController, authenticateEmployeeUseCase };
