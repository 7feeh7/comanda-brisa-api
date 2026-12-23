import { connection } from '@/database/connection';
import { BcryptHashProvider } from '@/providers/implementations/BcryptHashProvider';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { PostgresEstablishmentsRepository } from '@/repositories/implementations/PostgresEstablishmentsRepository';
import { ChangeOwnPinController } from './ChangeOwnPinController';
import { ChangeOwnPinUseCase } from './ChangeOwnPinUseCase';

const postgresEmployeesRepository = new PostgresEmployeesRepository(connection);
const postgresEstablishmentsRepository = new PostgresEstablishmentsRepository(
    connection,
);
const bcryptHashProvider = new BcryptHashProvider();
const knexTransactionProvider = new KnexTransactionProvider(connection);
const changeOwnPinUseCase = new ChangeOwnPinUseCase(
    postgresEmployeesRepository,
    postgresEstablishmentsRepository,
    bcryptHashProvider,
    knexTransactionProvider,
);
const changeOwnPinController = new ChangeOwnPinController(changeOwnPinUseCase);

export { changeOwnPinController, changeOwnPinUseCase };
