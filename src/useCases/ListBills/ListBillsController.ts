import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IListBillsQueryDTO } from './ListBillsDTO';
import type { ListBillsUseCase } from './ListBillsUseCase';

export class ListBillsController {
    constructor(private readonly listBillsUseCase: ListBillsUseCase) {}

    async handle(
        request: FastifyRequest<{ Querystring: IListBillsQueryDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.listBillsUseCase.execute({
            ...request.query,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
