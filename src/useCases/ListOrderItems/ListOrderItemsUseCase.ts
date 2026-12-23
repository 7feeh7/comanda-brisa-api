import type { EmployeeRole } from '@/entities/Employee';
import { DESTINATIONS, type Destination } from '@/entities/Product';
import type {
    IOrderItemsRepository,
    IQueuedOrderItem,
} from '@/repositories/IOrderItemsRepository';
import type {
    IListOrderItemsQueryDTO,
    IListOrderItemsResponseDTO,
} from './ListOrderItemsDTO';

const MAX_LISTED_ITEMS = 200;

function visibleDestinations(
    role: EmployeeRole,
    requested?: Destination[],
): Destination[] | undefined {
    if (role !== 'KITCHEN') {
        return requested;
    }

    return (requested ?? [...DESTINATIONS]).filter(
        (destination) => destination !== 'DIRECT',
    );
}

function toResponse({
    item,
    createdAt,
    updatedAt,
    ...context
}: IQueuedOrderItem): IListOrderItemsResponseDTO[number] {
    return {
        id: item.id,
        orderId: context.orderId,
        billId: context.billId,
        tableIdentifier: context.tableIdentifier,
        waiterName: context.waiterName,
        productName: item.productName,
        variationName: item.variationName,
        quantity: item.quantity,
        note: item.note,
        destination: item.destination,
        status: item.status,
        createdAt: createdAt.toISOString(),
        updatedAt: updatedAt.toISOString(),
        preparingAt: item.preparingAt?.toISOString() ?? null,
        readyAt: item.readyAt?.toISOString() ?? null,
        deliveredAt: item.deliveredAt?.toISOString() ?? null,
        canceledAt: item.canceledAt?.toISOString() ?? null,
        cancellationReason: item.cancellationReason,
        canceledByName: context.canceledByName,
    };
}

export class ListOrderItemsUseCase {
    constructor(private readonly orderItemsRepository: IOrderItemsRepository) {}

    async execute({
        establishmentId,
        role,
        status,
        destination,
        updatedSince,
    }: IListOrderItemsQueryDTO & {
        establishmentId: string;
        role: EmployeeRole;
    }): Promise<IListOrderItemsResponseDTO> {
        const items = await this.orderItemsRepository.listFromOpenBills(
            establishmentId,
            {
                statuses: status,
                destinations: visibleDestinations(role, destination),
                updatedSince: updatedSince ? new Date(updatedSince) : undefined,
                limit: MAX_LISTED_ITEMS,
            },
        );

        return items.map(toResponse);
    }
}
