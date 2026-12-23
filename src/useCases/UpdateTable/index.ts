import { connection } from '@/database/connection';
import { PostgresTablesRepository } from '@/repositories/implementations/PostgresTablesRepository';
import { UpdateTableController } from './UpdateTableController';
import { UpdateTableUseCase } from './UpdateTableUseCase';

const postgresTablesRepository = new PostgresTablesRepository(connection);
const updateTableUseCase = new UpdateTableUseCase(postgresTablesRepository);
const updateTableController = new UpdateTableController(updateTableUseCase);

export { updateTableController, updateTableUseCase };
