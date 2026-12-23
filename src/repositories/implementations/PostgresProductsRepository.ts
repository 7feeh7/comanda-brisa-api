import { type Destination, Product } from '@/entities/Product';
import { ProductVariation } from '@/entities/ProductVariation';
import { centsToDatabaseText, databaseTextToCents } from '@/utils/money';
import type {
    IOrderableVariation,
    IProductsFilter,
    IProductsRepository,
} from '../IProductsRepository';
import { PostgresRepository } from './PostgresRepository';
import { rejectDuplicate } from './rejectDuplicate';

interface IProductRow {
    id: string;
    establishment_id: string;
    category_id: string;
    name: string;
    description: string | null;
    destination: Destination;
    image_url: string | null;
    available: boolean;
    active: boolean;
}

interface IVariationRow {
    id: string;
    establishment_id: string;
    product_id: string;
    name: string;
    price: string | null;
    active: boolean;
}

interface IOrderableVariationRow {
    variation_id: string;
    variation_name: string;
    price: string | null;
    variation_active: boolean;
    product_name: string;
    destination: Destination;
    product_active: boolean;
    product_available: boolean;
    category_active: boolean;
}

const DUPLICATE_VARIATION = 'Já existe uma variação com esse nome no produto';

function toPriceCents(price: string | null): number | null {
    return price === null ? null : databaseTextToCents(price);
}

function toPriceText(priceCents: number | null): string | null {
    return priceCents === null ? null : centsToDatabaseText(priceCents);
}

function toVariation(row: IVariationRow): ProductVariation {
    return new ProductVariation(
        {
            name: row.name,
            priceCents: toPriceCents(row.price),
            active: row.active,
        },
        row.id,
    );
}

function toProduct(row: IProductRow, variations: ProductVariation[]): Product {
    return new Product(
        {
            establishmentId: row.establishment_id,
            categoryId: row.category_id,
            name: row.name,
            description: row.description,
            destination: row.destination,
            imageUrl: row.image_url,
            available: row.available,
            active: row.active,
            variations,
        },
        row.id,
    );
}

function toVariationRow(
    product: Product,
    variation: ProductVariation,
): IVariationRow {
    return {
        id: variation.id,
        establishment_id: product.establishmentId,
        product_id: product.id,
        name: variation.name,
        price: toPriceText(variation.priceCents),
        active: variation.active,
    };
}

export class PostgresProductsRepository
    extends PostgresRepository
    implements IProductsRepository
{
    async findById(
        id: string,
        establishmentId: string,
    ): Promise<Product | null> {
        const row = await this.ofEstablishment(id, establishmentId).first();

        if (!row) {
            return null;
        }

        const [product] = await this.withVariations([row], establishmentId);

        return product;
    }

    async list(
        establishmentId: string,
        { categoryId, active }: IProductsFilter,
    ): Promise<Product[]> {
        const query = this.connection('products')
            .join('categories', 'categories.id', 'products.category_id')
            .where('products.establishment_id', establishmentId)
            .select('products.*')
            .orderByRaw(
                'categories.sort_order, lower(categories.name), lower(products.name), products.id',
            );

        if (categoryId) {
            query.where('products.category_id', categoryId);
        }

        if (active !== undefined) {
            query.where('products.active', active);
        }

        return this.withVariations(await query, establishmentId);
    }

    async findOrderableVariations(
        variationIds: string[],
        establishmentId: string,
    ): Promise<IOrderableVariation[]> {
        const rows: IOrderableVariationRow[] = await this.connection(
            'product_variations as variations',
        )
            .join('products', 'products.id', 'variations.product_id')
            .join('categories', 'categories.id', 'products.category_id')
            .where('variations.establishment_id', establishmentId)
            .whereIn('variations.id', variationIds)
            .select({
                variation_id: 'variations.id',
                variation_name: 'variations.name',
                price: 'variations.price',
                variation_active: 'variations.active',
                product_name: 'products.name',
                destination: 'products.destination',
                product_active: 'products.active',
                product_available: 'products.available',
                category_active: 'categories.active',
            });

        return rows.map((row) => ({
            variationId: row.variation_id,
            variationName: row.variation_name,
            priceCents: toPriceCents(row.price),
            variationActive: row.variation_active,
            productName: row.product_name,
            destination: row.destination,
            productActive: row.product_active,
            productAvailable: row.product_available,
            categoryActive: row.category_active,
        }));
    }

    async save(product: Product): Promise<void> {
        await this.products.insert({
            id: product.id,
            establishment_id: product.establishmentId,
            category_id: product.categoryId,
            name: product.name,
            description: product.description,
            destination: product.destination,
            image_url: product.imageUrl,
            available: product.available,
            active: product.active,
        });
        await rejectDuplicate(
            this.variations.insert(
                product.variations.map((variation) =>
                    toVariationRow(product, variation),
                ),
            ),
            DUPLICATE_VARIATION,
        );
    }

    async update(product: Product): Promise<void> {
        await this.ofEstablishment(product.id, product.establishmentId).update({
            category_id: product.categoryId,
            name: product.name,
            description: product.description,
            destination: product.destination,
            image_url: product.imageUrl,
        });
    }

    async setActive(
        id: string,
        establishmentId: string,
        active: boolean,
    ): Promise<boolean> {
        const updatedRows = await this.ofEstablishment(
            id,
            establishmentId,
        ).update({ active });

        return updatedRows > 0;
    }

    async setAvailable(
        id: string,
        establishmentId: string,
        available: boolean,
    ): Promise<boolean> {
        const updatedRows = await this.ofEstablishment(
            id,
            establishmentId,
        ).update({ available });

        return updatedRows > 0;
    }

    async saveVariation(
        product: Product,
        variation: ProductVariation,
    ): Promise<void> {
        await rejectDuplicate(
            this.variations.insert(toVariationRow(product, variation)),
            DUPLICATE_VARIATION,
        );
    }

    async updateVariation(
        product: Product,
        variation: ProductVariation,
    ): Promise<void> {
        const { name, price } = toVariationRow(product, variation);

        await rejectDuplicate(
            this.variations
                .where({
                    id: variation.id,
                    product_id: product.id,
                    establishment_id: product.establishmentId,
                })
                .update({ name, price }),
            DUPLICATE_VARIATION,
        );
    }

    async setVariationActive(
        variationId: string,
        productId: string,
        establishmentId: string,
        active: boolean,
    ): Promise<boolean> {
        const updatedRows = await this.variations
            .where({
                id: variationId,
                product_id: productId,
                establishment_id: establishmentId,
            })
            .update({ active });

        return updatedRows > 0;
    }

    private async withVariations(
        rows: IProductRow[],
        establishmentId: string,
    ): Promise<Product[]> {
        const variationRows = await this.variations
            .where({ establishment_id: establishmentId })
            .whereIn(
                'product_id',
                rows.map((row) => row.id),
            )
            .orderByRaw('lower(name)');
        const rowsByProduct = Map.groupBy(
            variationRows,
            (variation) => variation.product_id,
        );

        return rows.map((row) =>
            toProduct(row, (rowsByProduct.get(row.id) ?? []).map(toVariation)),
        );
    }

    private get products() {
        return this.connection<IProductRow>('products');
    }

    private get variations() {
        return this.connection<IVariationRow>('product_variations');
    }

    private ofEstablishment(id: string, establishmentId: string) {
        return this.products.where({ id, establishment_id: establishmentId });
    }
}
