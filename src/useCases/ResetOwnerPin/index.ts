import { connection } from '@/database/connection';
import { BcryptHashProvider } from '@/providers/implementations/BcryptHashProvider';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { ResetOwnerPinUseCase } from './ResetOwnerPinUseCase';

const postgresEmployeesRepository = new PostgresEmployeesRepository(connection);
const bcryptHashProvider = new BcryptHashProvider();
const resetOwnerPinUseCase = new ResetOwnerPinUseCase(
    postgresEmployeesRepository,
    bcryptHashProvider,
);

export { resetOwnerPinUseCase };
