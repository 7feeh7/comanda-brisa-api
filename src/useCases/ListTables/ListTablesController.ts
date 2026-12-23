import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IListTablesQueryDTO } from './ListTablesDTO';
import type { ListTablesUseCase } from './ListTablesUseCase';

export class ListTablesController {
    constructor(private readonly listTablesUseCase: ListTablesUseCase) {}

    async handle(
        request: FastifyRequest<{ Querystring: IListTablesQueryDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.listTablesUseCase.execute({
            ...request.query,
            establishmentId: request.auth.establishmentId,
            role: request.auth.role,
        });

        await reply.status(200).send(result);
    }
}
