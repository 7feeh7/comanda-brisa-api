import { NotFoundError } from '@/errors/NotFoundError';
import type { IOrdersRepository } from '@/repositories/IOrdersRepository';
import { toOrderResponse } from '@/utils/toOrderResponse';
import type { IGetOrderParamsDTO, IGetOrderResponseDTO } from './GetOrderDTO';

export class GetOrderUseCase {
    constructor(private readonly ordersRepository: IOrdersRepository) {}

    async execute({
        id,
        establishmentId,
    }: IGetOrderParamsDTO & {
        establishmentId: string;
    }): Promise<IGetOrderResponseDTO> {
        const order = await this.ordersRepository.findDetails(
            id,
            establishmentId,
        );

        if (!order) {
            throw new NotFoundError('Pedido não encontrado');
        }

        return {
            ...toOrderResponse(order),
            billId: order.billId,
            table: order.table,
        };
    }
}
