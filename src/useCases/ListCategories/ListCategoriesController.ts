import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ListCategoriesUseCase } from './ListCategoriesUseCase';

export class ListCategoriesController {
    constructor(
        private readonly listCategoriesUseCase: ListCategoriesUseCase,
    ) {}

    async handle(request: FastifyRequest, reply: FastifyReply): Promise<void> {
        const result = await this.listCategoriesUseCase.execute({
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
