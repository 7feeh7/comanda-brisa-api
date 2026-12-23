import { connection } from '@/database/connection';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { UpdateProductVariationController } from './UpdateProductVariationController';
import { UpdateProductVariationUseCase } from './UpdateProductVariationUseCase';

const postgresProductsRepository = new PostgresProductsRepository(connection);
const updateProductVariationUseCase = new UpdateProductVariationUseCase(
    postgresProductsRepository,
);
const updateProductVariationController = new UpdateProductVariationController(
    updateProductVariationUseCase,
);

export { updateProductVariationController, updateProductVariationUseCase };
