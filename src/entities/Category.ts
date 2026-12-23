import { randomUUID } from 'node:crypto';

export interface ICategoryProps {
    establishmentId: string;
    name: string;
    sortOrder: number;
    active?: boolean;
}

export class Category {
    readonly id: string;
    readonly establishmentId: string;
    name: string;
    sortOrder: number;
    active: boolean;

    constructor(props: ICategoryProps, id: string = randomUUID()) {
        this.id = id;
        this.establishmentId = props.establishmentId;
        this.name = props.name;
        this.sortOrder = props.sortOrder;
        this.active = props.active ?? true;
    }
}
