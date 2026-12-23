import { NotFoundError } from '@/errors/NotFoundError';
import type { ICategoriesRepository } from '@/repositories/ICategoriesRepository';
import type { IProductsRepository } from '@/repositories/IProductsRepository';
import type {
    IUpdateProductParamsDTO,
    IUpdateProductRequestDTO,
} from './UpdateProductDTO';

export class UpdateProductUseCase {
    constructor(
        private readonly productsRepository: IProductsRepository,
        private readonly categoriesRepository: ICategoriesRepository,
    ) {}

    async execute({
        id,
        establishmentId,
        categoryId,
        name,
        description,
        destination,
        imageUrl,
    }: IUpdateProductParamsDTO &
        IUpdateProductRequestDTO & { establishmentId: string }): Promise<void> {
        const product = await this.productsRepository.findById(
            id,
            establishmentId,
        );

        if (!product) {
            throw new NotFoundError('Produto não encontrado');
        }

        // Produto de categoria desativada continua editável enquanto não troca de categoria.
        if (categoryId !== product.categoryId) {
            await this.ensureActiveCategory(categoryId, establishmentId);
        }

        product.categoryId = categoryId;
        product.name = name;
        product.description = description ?? null;
        product.destination = destination;
        product.imageUrl = imageUrl ?? null;
        await this.productsRepository.update(product);
    }

    private async ensureActiveCategory(
        categoryId: string,
        establishmentId: string,
    ): Promise<void> {
        const category = await this.categoriesRepository.findById(
            categoryId,
            establishmentId,
        );

        if (!category?.active) {
            throw new NotFoundError('Categoria não encontrada');
        }
    }
}
