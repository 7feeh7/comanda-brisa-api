import { connection } from '@/database/connection';
import { PostgresTablesRepository } from '@/repositories/implementations/PostgresTablesRepository';
import { CreateTableController } from './CreateTableController';
import { CreateTableUseCase } from './CreateTableUseCase';

const postgresTablesRepository = new PostgresTablesRepository(connection);
const createTableUseCase = new CreateTableUseCase(postgresTablesRepository);
const createTableController = new CreateTableController(createTableUseCase);

export { createTableController, createTableUseCase };
