import type { FastifyReply, FastifyRequest } from 'fastify';
import type { GetMenuUseCase } from './GetMenuUseCase';

export class GetMenuController {
    constructor(private readonly getMenuUseCase: GetMenuUseCase) {}

    async handle(request: FastifyRequest, reply: FastifyReply): Promise<void> {
        const result = await this.getMenuUseCase.execute({
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
