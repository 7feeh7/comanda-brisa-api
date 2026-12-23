import { connection } from '@/database/connection';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { SetProductActiveController } from './SetProductActiveController';
import { SetProductActiveUseCase } from './SetProductActiveUseCase';

const postgresProductsRepository = new PostgresProductsRepository(connection);
const setProductActiveUseCase = new SetProductActiveUseCase(
    postgresProductsRepository,
);
const setProductActiveController = new SetProductActiveController(
    setProductActiveUseCase,
);

export { setProductActiveController, setProductActiveUseCase };
