import { connection } from '@/database/connection';
import { BcryptHashProvider } from '@/providers/implementations/BcryptHashProvider';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { PostgresEstablishmentsRepository } from '@/repositories/implementations/PostgresEstablishmentsRepository';
import { ResetEmployeePinController } from './ResetEmployeePinController';
import { ResetEmployeePinUseCase } from './ResetEmployeePinUseCase';

const postgresEmployeesRepository = new PostgresEmployeesRepository(connection);
const postgresEstablishmentsRepository = new PostgresEstablishmentsRepository(
    connection,
);
const bcryptHashProvider = new BcryptHashProvider();
const knexTransactionProvider = new KnexTransactionProvider(connection);
const resetEmployeePinUseCase = new ResetEmployeePinUseCase(
    postgresEmployeesRepository,
    postgresEstablishmentsRepository,
    bcryptHashProvider,
    knexTransactionProvider,
);
const resetEmployeePinController = new ResetEmployeePinController(
    resetEmployeePinUseCase,
);

export { resetEmployeePinController, resetEmployeePinUseCase };
