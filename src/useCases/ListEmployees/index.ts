import { connection } from '@/database/connection';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { ListEmployeesController } from './ListEmployeesController';
import { ListEmployeesUseCase } from './ListEmployeesUseCase';

const postgresEmployeesRepository = new PostgresEmployeesRepository(connection);
const listEmployeesUseCase = new ListEmployeesUseCase(
    postgresEmployeesRepository,
);
const listEmployeesController = new ListEmployeesController(
    listEmployeesUseCase,
);

export { listEmployeesController, listEmployeesUseCase };
