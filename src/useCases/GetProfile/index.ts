import { connection } from '@/database/connection';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { PostgresEstablishmentsRepository } from '@/repositories/implementations/PostgresEstablishmentsRepository';
import { GetProfileController } from './GetProfileController';
import { GetProfileUseCase } from './GetProfileUseCase';

const postgresEmployeesRepository = new PostgresEmployeesRepository(connection);
const postgresEstablishmentsRepository = new PostgresEstablishmentsRepository(
    connection,
);
const getProfileUseCase = new GetProfileUseCase(
    postgresEmployeesRepository,
    postgresEstablishmentsRepository,
);
const getProfileController = new GetProfileController(getProfileUseCase);

export { getProfileController, getProfileUseCase };
