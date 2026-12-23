import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import type { IListCategoriesResponseDTO } from './ListCategoriesDTO';

export class ListCategoriesUseCase {
    constructor(private readonly categoriesRepository: ICategoriesRepository) {}

    async execute({
        establishmentId,
    }: {
        establishmentId: string;
    }): Promise<IListCategoriesResponseDTO> {
        const categories =
            await this.categoriesRepository.list(establishmentId);

        return categories.map(({ id, name, sortOrder, active }) => ({
            id,
            name,
            sortOrder,
            active,
        }));
    }
}
