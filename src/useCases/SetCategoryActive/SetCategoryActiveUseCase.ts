import { NotFoundError } from '@/errors/NotFoundError';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import type {
    ISetCategoryActiveParamsDTO,
    ISetCategoryActiveRequestDTO,
} from './SetCategoryActiveDTO';

export class SetCategoryActiveUseCase {
    constructor(private readonly categoriesRepository: ICategoriesRepository) {}

    async execute({
        id,
        establishmentId,
        active,
    }: ISetCategoryActiveParamsDTO &
        ISetCategoryActiveRequestDTO & {
            establishmentId: string;
        }): Promise<void> {
        const updated = await this.categoriesRepository.setActive(
            id,
            establishmentId,
            active,
        );

        if (!updated) {
            throw new NotFoundError('Categoria não encontrada');
        }
    }
}
