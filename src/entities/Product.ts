import { randomUUID } from 'node:crypto';
import type { ProductVariation } from './ProductVariation';

export const DESTINATIONS = ['DIRECT', 'COUNTER', 'KITCHEN'] as const;
export type Destination = (typeof DESTINATIONS)[number];

export interface IProductProps {
    establishmentId: string;
    categoryId: string;
    name: string;
    description: string | null;
    destination: Destination;
    imageUrl: string | null;
    available?: boolean;
    active?: boolean;
    variations: ProductVariation[];
}

export class Product {
    readonly id: string;
    readonly establishmentId: string;
    categoryId: string;
    name: string;
    description: string | null;
    destination: Destination;
    imageUrl: string | null;
    available: boolean;
    active: boolean;
    variations: ProductVariation[];

    constructor(props: IProductProps, id: string = randomUUID()) {
        this.id = id;
        this.establishmentId = props.establishmentId;
        this.categoryId = props.categoryId;
        this.name = props.name;
        this.description = props.description;
        this.destination = props.destination;
        this.imageUrl = props.imageUrl;
        this.available = props.available ?? true;
        this.active = props.active ?? true;
        this.variations = props.variations;
    }
}
