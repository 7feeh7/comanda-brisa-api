import { connection } from '@/database/connection';
import { PostgresTablesRepository } from '@/repositories/implementations/PostgresTablesRepository';
import { ListTablesController } from './ListTablesController';
import { ListTablesUseCase } from './ListTablesUseCase';

const postgresTablesRepository = new PostgresTablesRepository(connection);
const listTablesUseCase = new ListTablesUseCase(postgresTablesRepository);
const listTablesController = new ListTablesController(listTablesUseCase);

export { listTablesController, listTablesUseCase };
