import { connection } from '@/database/connection';
import { tokenProvider } from '@/providers/tokenProvider';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { PostgresEstablishmentsRepository } from '@/repositories/implementations/PostgresEstablishmentsRepository';
import { RefreshTokenController } from './RefreshTokenController';
import { RefreshTokenUseCase } from './RefreshTokenUseCase';

const postgresEmployeesRepository = new PostgresEmployeesRepository(connection);
const postgresEstablishmentsRepository = new PostgresEstablishmentsRepository(
    connection,
);
const refreshTokenUseCase = new RefreshTokenUseCase(
    postgresEmployeesRepository,
    postgresEstablishmentsRepository,
    tokenProvider,
);
const refreshTokenController = new RefreshTokenController(refreshTokenUseCase);

export { refreshTokenController, refreshTokenUseCase };
