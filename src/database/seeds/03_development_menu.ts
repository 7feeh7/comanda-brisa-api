import type { Knex } from 'knex';
import { Category } from '@/entities/Category';
import { type Destination, Product } from '@/entities/Product';
import { ProductVariation } from '@/entities/ProductVariation';
import { PostgresCategoriesRepository } from '@/repositories/implementations/PostgresCategoriesRepository';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { SEED_ESTABLISHMENT_ID } from '../seedEstablishment';

interface IProductSeed {
    name: string;
    destination: Destination;
    priceCentsByVariation: Record<string, number | null>;
}

const MENU: Record<string, IProductSeed[]> = {
    'Bebidas geladas': [
        {
            name: 'Skol 600ml',
            destination: 'DIRECT',
            priceCentsByVariation: { Única: 1500 },
        },
        {
            name: 'Água de coco',
            destination: 'DIRECT',
            priceCentsByVariation: { Única: 1000 },
        },
    ],
    Drinks: [
        {
            name: 'Caipirinha',
            destination: 'COUNTER',
            priceCentsByVariation: { Única: 2000 },
        },
        {
            name: 'Suco de laranja',
            destination: 'COUNTER',
            priceCentsByVariation: { Única: 1200 },
        },
    ],
    Destilados: [
        {
            name: 'Rum',
            destination: 'COUNTER',
            priceCentsByVariation: { Dose: 1200, Litro: 15000 },
        },
        {
            name: 'Tequila',
            destination: 'COUNTER',
            priceCentsByVariation: { Dose: null },
        },
    ],
    Petiscos: [
        {
            name: 'Batata frita',
            destination: 'KITCHEN',
            priceCentsByVariation: { Única: 3500 },
        },
        {
            name: 'Isca de peixe',
            destination: 'KITCHEN',
            priceCentsByVariation: { Única: 5990 },
        },
    ],
    'Pratos principais': [
        {
            name: 'Moqueca',
            destination: 'KITCHEN',
            priceCentsByVariation: { Única: 12000 },
        },
        {
            name: 'Peixe frito',
            destination: 'KITCHEN',
            priceCentsByVariation: { Única: 9000 },
        },
    ],
};

async function seedCategory(
    categoriesRepository: PostgresCategoriesRepository,
    establishmentId: string,
    name: string,
): Promise<Category> {
    const existing = await categoriesRepository.findByName(
        name,
        establishmentId,
    );

    if (existing) {
        return existing;
    }

    const category = new Category({
        establishmentId,
        name,
        sortOrder: await categoriesRepository.nextSortOrder(establishmentId),
    });
    await categoriesRepository.save(category);

    return category;
}

function toProduct(
    { name, destination, priceCentsByVariation }: IProductSeed,
    category: Category,
): Product {
    return new Product({
        establishmentId: category.establishmentId,
        categoryId: category.id,
        name,
        description: null,
        destination,
        imageUrl: null,
        variations: Object.entries(priceCentsByVariation).map(
            ([variationName, priceCents]) =>
                new ProductVariation({ name: variationName, priceCents }),
        ),
    });
}

export async function seed(knex: Knex): Promise<void> {
    const establishmentId = SEED_ESTABLISHMENT_ID;

    await knex.transaction(async (transaction) => {
        const categoriesRepository = new PostgresCategoriesRepository(
            transaction,
        );
        const productsRepository = new PostgresProductsRepository(transaction);
        const existingProducts = await productsRepository.list(
            establishmentId,
            {},
        );
        const existingNames = new Set(existingProducts.map(({ name }) => name));

        for (const [categoryName, products] of Object.entries(MENU)) {
            const category = await seedCategory(
                categoriesRepository,
                establishmentId,
                categoryName,
            );

            for (const product of products) {
                if (!existingNames.has(product.name)) {
                    await productsRepository.save(toProduct(product, category));
                }
            }
        }
    });
}
