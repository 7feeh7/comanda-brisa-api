import { connection } from '@/database/connection';
import { PostgresEmployeesRepository } from '@/repositories/implementations/PostgresEmployeesRepository';
import { GetEmployeeController } from './GetEmployeeController';
import { GetEmployeeUseCase } from './GetEmployeeUseCase';

const postgresEmployeesRepository = new PostgresEmployeesRepository(connection);
const getEmployeeUseCase = new GetEmployeeUseCase(postgresEmployeesRepository);
const getEmployeeController = new GetEmployeeController(getEmployeeUseCase);

export { getEmployeeController, getEmployeeUseCase };
