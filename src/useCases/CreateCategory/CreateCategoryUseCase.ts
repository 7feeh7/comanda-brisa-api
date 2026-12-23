import { Category } from '@/entities/Category';
import { ConflictError } from '@/errors/ConflictError';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import type { ICreateCategoryRequestDTO } from './CreateCategoryDTO';

export class CreateCategoryUseCase {
    constructor(private readonly categoriesRepository: ICategoriesRepository) {}

    async execute({
        establishmentId,
        name,
        sortOrder,
    }: ICreateCategoryRequestDTO & { establishmentId: string }): Promise<void> {
        if (await this.categoriesRepository.findByName(name, establishmentId)) {
            throw new ConflictError('Já existe uma categoria com esse nome');
        }

        await this.categoriesRepository.save(
            new Category({
                establishmentId,
                name,
                sortOrder:
                    sortOrder ??
                    (await this.categoriesRepository.nextSortOrder(
                        establishmentId,
                    )),
            }),
        );
    }
}
