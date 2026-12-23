import { connection } from '@/database/connection';
import { PostgresCategoriesRepository } from '@/repositories/implementations/PostgresCategoriesRepository';
import { UpdateCategoryController } from './UpdateCategoryController';
import { UpdateCategoryUseCase } from './UpdateCategoryUseCase';

const postgresCategoriesRepository = new PostgresCategoriesRepository(
    connection,
);
const updateCategoryUseCase = new UpdateCategoryUseCase(
    postgresCategoriesRepository,
);
const updateCategoryController = new UpdateCategoryController(
    updateCategoryUseCase,
);

export { updateCategoryController, updateCategoryUseCase };
