import { connection } from '@/database/connection';
import { PostgresEstablishmentsRepository } from '@/repositories/implementations/PostgresEstablishmentsRepository';
import { GetEstablishmentController } from './GetEstablishmentController';
import { GetEstablishmentUseCase } from './GetEstablishmentUseCase';

const postgresEstablishmentsRepository = new PostgresEstablishmentsRepository(
    connection,
);
const getEstablishmentUseCase = new GetEstablishmentUseCase(
    postgresEstablishmentsRepository,
);
const getEstablishmentController = new GetEstablishmentController(
    getEstablishmentUseCase,
);

export { getEstablishmentController, getEstablishmentUseCase };
