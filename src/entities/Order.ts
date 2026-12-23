import type { OrderItem } from './OrderItem';

export interface IOrderProps {
    id: string;
    establishmentId: string;
    billId: string;
    waiterId: string;
    items: OrderItem[];
}

export class Order {
    readonly id: string;
    readonly establishmentId: string;
    readonly billId: string;
    readonly waiterId: string;
    readonly items: OrderItem[];

    constructor(props: IOrderProps) {
        this.id = props.id;
        this.establishmentId = props.establishmentId;
        this.billId = props.billId;
        this.waiterId = props.waiterId;
        this.items = props.items;
    }
}
