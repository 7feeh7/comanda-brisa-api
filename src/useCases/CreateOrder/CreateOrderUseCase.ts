import { Bill } from '@/entities/Bill';
import { Order } from '@/entities/Order';
import { OrderItem } from '@/entities/OrderItem';
import { NotFoundError } from '@/errors/NotFoundError';
import { ValidationError } from '@/errors/ValidationError';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import type { IBillsRepository } from '@/repositories/IBillsRepository';
import type { IOrdersRepository } from '@/repositories/IOrdersRepository';
import type {
    IOrderableVariation,
    IProductsRepository,
} from '@/repositories/IProductsRepository';
import type { ITablesRepository } from '@/repositories/ITablesRepository';
import type { ICreateOrderRequestDTO } from './CreateOrderDTO';

type CreateOrderInput = ICreateOrderRequestDTO & {
    employeeId: string;
    establishmentId: string;
};

type RequestedItem = ICreateOrderRequestDTO['items'][number];

function describeUnavailability(variation: IOrderableVariation): string | null {
    const { productName, variationName } = variation;

    if (!variation.productActive || !variation.categoryActive) {
        return `${productName} está fora do cardápio`;
    }

    if (!variation.productAvailable) {
        return `${productName} está em falta`;
    }

    if (!variation.variationActive) {
        return `${productName} (${variationName}) está fora do cardápio`;
    }

    return variation.priceCents === null
        ? `${productName} (${variationName}) está sem preço`
        : null;
}

function toOrderItem(
    { quantity, note }: RequestedItem,
    variation: IOrderableVariation | undefined,
): OrderItem {
    if (!variation) {
        throw new ValidationError(
            'O pedido tem um produto que não existe no cardápio',
        );
    }

    const problem = describeUnavailability(variation);

    if (problem || variation.priceCents === null) {
        throw new ValidationError(`Pedido recusado: ${problem}`);
    }

    return new OrderItem({
        productVariationId: variation.variationId,
        productName: variation.productName,
        variationName: variation.variationName,
        unitPriceCents: variation.priceCents,
        destination: variation.destination,
        quantity,
        note: note || null,
    });
}

export class CreateOrderUseCase {
    constructor(
        private readonly tablesRepository: ITablesRepository,
        private readonly billsRepository: IBillsRepository,
        private readonly ordersRepository: IOrdersRepository,
        private readonly productsRepository: IProductsRepository,
        private readonly transactionProvider: ITransactionProvider,
    ) {}

    async execute(input: CreateOrderInput): Promise<{ created: boolean }> {
        return this.transactionProvider.runInTransaction(() =>
            this.create(input),
        );
    }

    private async create({
        id,
        tableId,
        items,
        employeeId,
        establishmentId,
    }: CreateOrderInput): Promise<{ created: boolean }> {
        const table = await this.tablesRepository.findByIdForUpdate(
            tableId,
            establishmentId,
        );

        if (!table?.active) {
            throw new NotFoundError('Mesa não encontrada');
        }

        if (await this.ordersRepository.exists(id, establishmentId)) {
            return { created: false };
        }

        const bill = await this.findOrOpenBill(
            tableId,
            employeeId,
            establishmentId,
        );

        await this.ordersRepository.save(
            new Order({
                id,
                establishmentId,
                billId: bill.id,
                waiterId: employeeId,
                items: await this.toOrderItems(items, establishmentId),
            }),
        );

        return { created: true };
    }

    private async findOrOpenBill(
        tableId: string,
        waiterId: string,
        establishmentId: string,
    ): Promise<Bill> {
        const openBill = await this.billsRepository.findOpenByTableForUpdate(
            tableId,
            establishmentId,
        );

        if (openBill) {
            return openBill;
        }

        const bill = new Bill({
            establishmentId,
            tableId,
            waiterId,
            openedAt: new Date(),
        });
        await this.billsRepository.save(bill);

        return bill;
    }

    private async toOrderItems(
        items: RequestedItem[],
        establishmentId: string,
    ): Promise<OrderItem[]> {
        const variations =
            await this.productsRepository.findOrderableVariations(
                [...new Set(items.map((item) => item.productVariationId))],
                establishmentId,
            );
        const variationsById = new Map(
            variations.map((variation) => [variation.variationId, variation]),
        );

        return items.map((item) =>
            toOrderItem(item, variationsById.get(item.productVariationId)),
        );
    }
}
