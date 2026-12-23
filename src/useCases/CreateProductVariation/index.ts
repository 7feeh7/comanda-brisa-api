import { connection } from '@/database/connection';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { CreateProductVariationController } from './CreateProductVariationController';
import { CreateProductVariationUseCase } from './CreateProductVariationUseCase';

const postgresProductsRepository = new PostgresProductsRepository(connection);
const createProductVariationUseCase = new CreateProductVariationUseCase(
    postgresProductsRepository,
);
const createProductVariationController = new CreateProductVariationController(
    createProductVariationUseCase,
);

export { createProductVariationController, createProductVariationUseCase };
