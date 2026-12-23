import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IDeliverOrderItemsRequestDTO } from './DeliverOrderItemsDTO';
import type { DeliverOrderItemsUseCase } from './DeliverOrderItemsUseCase';

export class DeliverOrderItemsController {
    constructor(
        private readonly deliverOrderItemsUseCase: DeliverOrderItemsUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{ Body: IDeliverOrderItemsRequestDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.deliverOrderItemsUseCase.execute({
            ...request.body,
            ...request.auth,
        });

        await reply.status(200).send();
    }
}
