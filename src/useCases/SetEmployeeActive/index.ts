import { connection } from '@/database/connection';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { PostgresEstablishmentsRepository } from '@/repositories/implementations/PostgresEstablishmentsRepository';
import { SetEmployeeActiveController } from './SetEmployeeActiveController';
import { SetEmployeeActiveUseCase } from './SetEmployeeActiveUseCase';

const postgresEmployeesRepository = new PostgresEmployeesRepository(connection);
const postgresEstablishmentsRepository = new PostgresEstablishmentsRepository(
    connection,
);
const knexTransactionProvider = new KnexTransactionProvider(connection);
const setEmployeeActiveUseCase = new SetEmployeeActiveUseCase(
    postgresEmployeesRepository,
    postgresEstablishmentsRepository,
    knexTransactionProvider,
);
const setEmployeeActiveController = new SetEmployeeActiveController(
    setEmployeeActiveUseCase,
);

export { setEmployeeActiveController, setEmployeeActiveUseCase };
