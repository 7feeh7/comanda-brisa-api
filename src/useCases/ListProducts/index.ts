import { connection } from '@/database/connection';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { ListProductsController } from './ListProductsController';
import { ListProductsUseCase } from './ListProductsUseCase';

const postgresProductsRepository = new PostgresProductsRepository(connection);
const listProductsUseCase = new ListProductsUseCase(postgresProductsRepository);
const listProductsController = new ListProductsController(listProductsUseCase);

export { listProductsController, listProductsUseCase };
