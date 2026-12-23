import { connection } from '@/database/connection';
import { PostgresCategoriesRepository } from '@/repositories/implementations/PostgresCategoriesRepository';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { UpdateProductController } from './UpdateProductController';
import { UpdateProductUseCase } from './UpdateProductUseCase';

const postgresProductsRepository = new PostgresProductsRepository(connection);
const postgresCategoriesRepository = new PostgresCategoriesRepository(
    connection,
);
const updateProductUseCase = new UpdateProductUseCase(
    postgresProductsRepository,
    postgresCategoriesRepository,
);
const updateProductController = new UpdateProductController(
    updateProductUseCase,
);

export { updateProductController, updateProductUseCase };
