import { ConflictError } from '@/errors/ConflictError';
import { NotFoundError } from '@/errors/NotFoundError';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import type {
    IUpdateCategoryParamsDTO,
    IUpdateCategoryRequestDTO,
} from './UpdateCategoryDTO';

export class UpdateCategoryUseCase {
    constructor(private readonly categoriesRepository: ICategoriesRepository) {}

    async execute({
        id,
        establishmentId,
        name,
        sortOrder,
    }: IUpdateCategoryParamsDTO &
        IUpdateCategoryRequestDTO & {
            establishmentId: string;
        }): Promise<void> {
        const category = await this.categoriesRepository.findById(
            id,
            establishmentId,
        );

        if (!category) {
            throw new NotFoundError('Categoria não encontrada');
        }

        const existing = await this.categoriesRepository.findByName(
            name,
            establishmentId,
        );

        if (existing && existing.id !== id) {
            throw new ConflictError('Já existe uma categoria com esse nome');
        }

        category.name = name;
        category.sortOrder = sortOrder ?? category.sortOrder;
        await this.categoriesRepository.update(category);
    }
}
