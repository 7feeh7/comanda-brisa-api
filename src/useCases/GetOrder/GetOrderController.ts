import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IGetOrderParamsDTO } from './GetOrderDTO';
import type { GetOrderUseCase } from './GetOrderUseCase';

export class GetOrderController {
    constructor(private readonly getOrderUseCase: GetOrderUseCase) {}

    async handle(
        request: FastifyRequest<{ Params: IGetOrderParamsDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.getOrderUseCase.execute({
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
