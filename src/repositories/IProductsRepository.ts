import type { Destination, Product } from '@/entities/Product';
import type { ProductVariation } from '@/entities/ProductVariation';

export interface IProductsFilter {
    categoryId?: string;
    active?: boolean;
}

export interface IOrderableVariation {
    variationId: string;
    variationName: string;
    priceCents: number | null;
    variationActive: boolean;
    productName: string;
    destination: Destination;
    productActive: boolean;
    productAvailable: boolean;
    categoryActive: boolean;
}

export interface IProductsRepository {
    findById(id: string, establishmentId: string): Promise<Product | null>;
    list(establishmentId: string, filter: IProductsFilter): Promise<Product[]>;
    findOrderableVariations(
        variationIds: string[],
        establishmentId: string,
    ): Promise<IOrderableVariation[]>;
    /** Grava produto e variações; quem chama garante a transação. */
    save(product: Product): Promise<void>;
    update(product: Product): Promise<void>;
    /** Devolve `false` quando o produto não existe no estabelecimento. */
    setActive(
        id: string,
        establishmentId: string,
        active: boolean,
    ): Promise<boolean>;
    /** Devolve `false` quando o produto não existe no estabelecimento. */
    setAvailable(
        id: string,
        establishmentId: string,
        available: boolean,
    ): Promise<boolean>;
    saveVariation(product: Product, variation: ProductVariation): Promise<void>;
    /** Grava só nome e preço. */
    updateVariation(
        product: Product,
        variation: ProductVariation,
    ): Promise<void>;
    /** Devolve `false` quando a variação não é do produto e do estabelecimento. */
    setVariationActive(
        variationId: string,
        productId: string,
        establishmentId: string,
        active: boolean,
    ): Promise<boolean>;
}
