import { connection } from '@/database/connection';
import { PostgresCategoriesRepository } from '@/repositories/implementations/PostgresCategoriesRepository';
import { CreateCategoryController } from './CreateCategoryController';
import { CreateCategoryUseCase } from './CreateCategoryUseCase';

const postgresCategoriesRepository = new PostgresCategoriesRepository(
    connection,
);
const createCategoryUseCase = new CreateCategoryUseCase(
    postgresCategoriesRepository,
);
const createCategoryController = new CreateCategoryController(
    createCategoryUseCase,
);

export { createCategoryController, createCategoryUseCase };
