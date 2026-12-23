import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IListOrderItemsQueryDTO } from './ListOrderItemsDTO';
import type { ListOrderItemsUseCase } from './ListOrderItemsUseCase';

export class ListOrderItemsController {
    constructor(
        private readonly listOrderItemsUseCase: ListOrderItemsUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{ Querystring: IListOrderItemsQueryDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.listOrderItemsUseCase.execute({
            ...request.query,
            establishmentId: request.auth.establishmentId,
            role: request.auth.role,
        });

        await reply.status(200).send(result);
    }
}
