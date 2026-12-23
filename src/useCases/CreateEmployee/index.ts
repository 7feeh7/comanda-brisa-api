import { connection } from '@/database/connection';
import { BcryptHashProvider } from '@/providers/implementations/BcryptHashProvider';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { CreateEmployeeController } from './CreateEmployeeController';
import { CreateEmployeeUseCase } from './CreateEmployeeUseCase';

const postgresEmployeesRepository = new PostgresEmployeesRepository(connection);
const bcryptHashProvider = new BcryptHashProvider();
const createEmployeeUseCase = new CreateEmployeeUseCase(
    postgresEmployeesRepository,
    bcryptHashProvider,
);
const createEmployeeController = new CreateEmployeeController(
    createEmployeeUseCase,
);

export { createEmployeeController, createEmployeeUseCase };
