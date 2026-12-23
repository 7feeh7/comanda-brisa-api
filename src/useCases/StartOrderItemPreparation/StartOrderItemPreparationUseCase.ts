import type { IOrderItemsRepository } from '@/repositories/IOrderItemsRepository';
import {
    changeOrderItemStatus,
    type IChangeOrderItemStatusInput,
} from '@/utils/changeOrderItemStatus';

export class StartOrderItemPreparationUseCase {
    constructor(private readonly orderItemsRepository: IOrderItemsRepository) {}

    async execute(input: IChangeOrderItemStatusInput): Promise<void> {
        await changeOrderItemStatus(this.orderItemsRepository, 'start', input);
    }
}
