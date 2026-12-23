import { connection } from '@/database/connection';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresCategoriesRepository } from '@/repositories/implementations/PostgresCategoriesRepository';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { CreateProductController } from './CreateProductController';
import { CreateProductUseCase } from './CreateProductUseCase';

const postgresProductsRepository = new PostgresProductsRepository(connection);
const postgresCategoriesRepository = new PostgresCategoriesRepository(
    connection,
);
const knexTransactionProvider = new KnexTransactionProvider(connection);
const createProductUseCase = new CreateProductUseCase(
    postgresProductsRepository,
    postgresCategoriesRepository,
    knexTransactionProvider,
);
const createProductController = new CreateProductController(
    createProductUseCase,
);

export { createProductController, createProductUseCase };
