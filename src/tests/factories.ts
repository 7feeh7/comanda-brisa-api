import { Bill, type IBillProps } from '@/entities/Bill';
import { Category, type ICategoryProps } from '@/entities/Category';
import { Employee, type IEmployeeProps } from '@/entities/Employee';
import {
    Establishment,
    type IEstablishmentProps,
} from '@/entities/Establishment';
import { type IOrderItemProps, OrderItem } from '@/entities/OrderItem';
import { type IPaymentProps, Payment } from '@/entities/Payment';
import { type IProductProps, Product } from '@/entities/Product';
import { ProductVariation } from '@/entities/ProductVariation';
import { type ITableProps, Table } from '@/entities/Table';
import type { IPaymentDetails } from '@/repositories/IPaymentsRepository';

export const ESTABLISHMENT_ID = 'barraca-1';

export function makeEstablishment(
    props: Partial<IEstablishmentProps> = {},
): Establishment {
    return new Establishment(
        {
            name: 'Barraca da Brisa',
            city: null,
            serviceFeeBasisPoints: 1000,
            active: true,
            ...props,
        },
        ESTABLISHMENT_ID,
    );
}

export function makeEmployee(
    props: Partial<IEmployeeProps> = {},
    id = 'funcionario-1',
): Employee {
    return new Employee(
        {
            establishmentId: ESTABLISHMENT_ID,
            name: 'Ana',
            phone: '5511999990001',
            pinHash: 'hash:1357',
            role: 'WAITER',
            ...props,
        },
        id,
    );
}

export function makeTable(
    props: Partial<ITableProps> = {},
    id = 'mesa-1',
): Table {
    return new Table(
        { establishmentId: ESTABLISHMENT_ID, identifier: '7', ...props },
        id,
    );
}

export function makeCategory(
    props: Partial<ICategoryProps> = {},
    id = 'categoria-1',
): Category {
    return new Category(
        {
            establishmentId: ESTABLISHMENT_ID,
            name: 'Petiscos',
            sortOrder: 0,
            ...props,
        },
        id,
    );
}

export function makeProduct(
    props: Partial<IProductProps> = {},
    id = 'produto-1',
): Product {
    return new Product(
        {
            establishmentId: ESTABLISHMENT_ID,
            categoryId: 'categoria-1',
            name: 'Batata frita',
            description: null,
            destination: 'KITCHEN',
            imageUrl: null,
            variations: [
                new ProductVariation(
                    { name: 'Única', priceCents: 3500 },
                    'variacao-1',
                ),
            ],
            ...props,
        },
        id,
    );
}

export function makeBill(
    props: Partial<IBillProps> = {},
    id = 'comanda-1',
): Bill {
    return new Bill(
        {
            establishmentId: ESTABLISHMENT_ID,
            tableId: 'mesa-1',
            waiterId: 'funcionario-1',
            openedAt: new Date('2026-12-23T15:00:00Z'),
            ...props,
        },
        id,
    );
}

export function makeOrderItem(
    props: Partial<IOrderItemProps> = {},
    id = 'item-1',
): OrderItem {
    return new OrderItem(
        {
            productVariationId: 'variacao-1',
            productName: 'Batata frita',
            variationName: 'Única',
            unitPriceCents: 10000,
            quantity: 1,
            note: null,
            destination: 'KITCHEN',
            ...props,
        },
        id,
    );
}

export function makePaymentDetails(
    props: Partial<IPaymentProps> = {},
): IPaymentDetails {
    return {
        payment: new Payment({
            id: 'pagamento-1',
            establishmentId: ESTABLISHMENT_ID,
            billId: 'comanda-1',
            method: 'PIX',
            amountCents: 10000,
            serviceFeeCents: 0,
            amountReceivedCents: null,
            changeAmountCents: null,
            paidAt: new Date('2026-12-23T18:00:00Z'),
            receivedByEmployeeId: 'funcionario-1',
            ...props,
        }),
        receivedBy: { id: 'funcionario-1', name: 'Ana' },
        canceledBy: null,
    };
}
