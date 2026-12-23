import { connection } from '@/database/connection';
import { PostgresCategoriesRepository } from '@/repositories/implementations/PostgresCategoriesRepository';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { GetMenuController } from './GetMenuController';
import { GetMenuUseCase } from './GetMenuUseCase';

const postgresCategoriesRepository = new PostgresCategoriesRepository(
    connection,
);
const postgresProductsRepository = new PostgresProductsRepository(connection);
const getMenuUseCase = new GetMenuUseCase(
    postgresCategoriesRepository,
    postgresProductsRepository,
);
const getMenuController = new GetMenuController(getMenuUseCase);

export { getMenuController, getMenuUseCase };
