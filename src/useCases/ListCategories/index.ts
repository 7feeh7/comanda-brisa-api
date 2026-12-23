import { connection } from '@/database/connection';
import { PostgresCategoriesRepository } from '@/repositories/implementations/PostgresCategoriesRepository';
import { ListCategoriesController } from './ListCategoriesController';
import { ListCategoriesUseCase } from './ListCategoriesUseCase';

const postgresCategoriesRepository = new PostgresCategoriesRepository(
    connection,
);
const listCategoriesUseCase = new ListCategoriesUseCase(
    postgresCategoriesRepository,
);
const listCategoriesController = new ListCategoriesController(
    listCategoriesUseCase,
);

export { listCategoriesController, listCategoriesUseCase };
