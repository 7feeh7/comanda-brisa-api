import type { Order } from '@/entities/Order';
import type { OrderItem } from '@/entities/OrderItem';
import type { IEmployeeReference, ITableReference } from './references';

export interface IBillOrder {
    id: string;
    createdAt: Date;
    waiter: IEmployeeReference;
    items: OrderItem[];
}

export interface IOrderDetails extends IBillOrder {
    billId: string;
    table: ITableReference;
}

export interface IOrdersRepository {
    exists(id: string, establishmentId: string): Promise<boolean>;
    findDetails(
        id: string,
        establishmentId: string,
    ): Promise<IOrderDetails | null>;
    listByBill(billId: string, establishmentId: string): Promise<IBillOrder[]>;
    /** Grava pedido e itens; quem chama garante a transação. */
    save(order: Order): Promise<void>;
}
