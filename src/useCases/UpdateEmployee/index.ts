import { connection } from '@/database/connection';
import { BcryptHashProvider } from '@/providers/implementations/BcryptHashProvider';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { PostgresEstablishmentsRepository } from '@/repositories/implementations/PostgresEstablishmentsRepository';
import { UpdateEmployeeController } from './UpdateEmployeeController';
import { UpdateEmployeeUseCase } from './UpdateEmployeeUseCase';

const postgresEmployeesRepository = new PostgresEmployeesRepository(connection);
const postgresEstablishmentsRepository = new PostgresEstablishmentsRepository(
    connection,
);
const bcryptHashProvider = new BcryptHashProvider();
const knexTransactionProvider = new KnexTransactionProvider(connection);
const updateEmployeeUseCase = new UpdateEmployeeUseCase(
    postgresEmployeesRepository,
    postgresEstablishmentsRepository,
    bcryptHashProvider,
    knexTransactionProvider,
);
const updateEmployeeController = new UpdateEmployeeController(
    updateEmployeeUseCase,
);

export { updateEmployeeController, updateEmployeeUseCase };
