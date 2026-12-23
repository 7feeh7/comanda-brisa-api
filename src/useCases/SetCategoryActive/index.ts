import { connection } from '@/database/connection';
import { PostgresCategoriesRepository } from '@/repositories/implementations/PostgresCategoriesRepository';
import { SetCategoryActiveController } from './SetCategoryActiveController';
import { SetCategoryActiveUseCase } from './SetCategoryActiveUseCase';

const postgresCategoriesRepository = new PostgresCategoriesRepository(
    connection,
);
const setCategoryActiveUseCase = new SetCategoryActiveUseCase(
    postgresCategoriesRepository,
);
const setCategoryActiveController = new SetCategoryActiveController(
    setCategoryActiveUseCase,
);

export { setCategoryActiveController, setCategoryActiveUseCase };
