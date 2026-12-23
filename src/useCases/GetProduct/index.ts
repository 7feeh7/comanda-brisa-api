import { connection } from '@/database/connection';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { GetProductController } from './GetProductController';
import { GetProductUseCase } from './GetProductUseCase';

const postgresProductsRepository = new PostgresProductsRepository(connection);
const getProductUseCase = new GetProductUseCase(postgresProductsRepository);
const getProductController = new GetProductController(getProductUseCase);

export { getProductController, getProductUseCase };
