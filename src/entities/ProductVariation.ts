import { randomUUID } from 'node:crypto';

export interface IProductVariationProps {
    name: string;
    priceCents: number | null;
    active?: boolean;
}

export class ProductVariation {
    readonly id: string;
    name: string;
    priceCents: number | null;
    active: boolean;

    constructor(props: IProductVariationProps, id: string = randomUUID()) {
        this.id = id;
        this.name = props.name;
        this.priceCents = props.priceCents;
        this.active = props.active ?? true;
    }
}
