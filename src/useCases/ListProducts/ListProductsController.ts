import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IListProductsQueryDTO } from './ListProductsDTO';
import type { ListProductsUseCase } from './ListProductsUseCase';

export class ListProductsController {
    constructor(private readonly listProductsUseCase: ListProductsUseCase) {}

    async handle(
        request: FastifyRequest<{ Querystring: IListProductsQueryDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.listProductsUseCase.execute({
            ...request.query,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
