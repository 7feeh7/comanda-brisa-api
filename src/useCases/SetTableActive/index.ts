import { connection } from '@/database/connection';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresBillsRepository } from '@/repositories/implementations/PostgresBillsRepository';
import { PostgresTablesRepository } from '@/repositories/implementations/PostgresTablesRepository';
import { SetTableActiveController } from './SetTableActiveController';
import { SetTableActiveUseCase } from './SetTableActiveUseCase';

const postgresTablesRepository = new PostgresTablesRepository(connection);
const postgresBillsRepository = new PostgresBillsRepository(connection);
const knexTransactionProvider = new KnexTransactionProvider(connection);
const setTableActiveUseCase = new SetTableActiveUseCase(
    postgresTablesRepository,
    postgresBillsRepository,
    knexTransactionProvider,
);
const setTableActiveController = new SetTableActiveController(
    setTableActiveUseCase,
);

export { setTableActiveController, setTableActiveUseCase };
