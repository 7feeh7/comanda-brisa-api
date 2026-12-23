import { connection } from '@/database/connection';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { SetProductVariationActiveController } from './SetProductVariationActiveController';
import { SetProductVariationActiveUseCase } from './SetProductVariationActiveUseCase';

const postgresProductsRepository = new PostgresProductsRepository(connection);
const setProductVariationActiveUseCase = new SetProductVariationActiveUseCase(
    postgresProductsRepository,
);
const setProductVariationActiveController =
    new SetProductVariationActiveController(setProductVariationActiveUseCase);

export {
    setProductVariationActiveController,
    setProductVariationActiveUseCase,
};
