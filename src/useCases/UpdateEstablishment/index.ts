import { connection } from '@/database/connection';
import { PostgresEstablishmentsRepository } from '@/repositories/implementations/PostgresEstablishmentsRepository';
import { UpdateEstablishmentController } from './UpdateEstablishmentController';
import { UpdateEstablishmentUseCase } from './UpdateEstablishmentUseCase';

const postgresEstablishmentsRepository = new PostgresEstablishmentsRepository(
    connection,
);
const updateEstablishmentUseCase = new UpdateEstablishmentUseCase(
    postgresEstablishmentsRepository,
);
const updateEstablishmentController = new UpdateEstablishmentController(
    updateEstablishmentUseCase,
);

export { updateEstablishmentController, updateEstablishmentUseCase };
