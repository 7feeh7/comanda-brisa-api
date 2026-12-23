import type { FastifyReply, FastifyRequest } from 'fastify';
import type { GetEstablishmentUseCase } from './GetEstablishmentUseCase';

export class GetEstablishmentController {
    constructor(
        private readonly getEstablishmentUseCase: GetEstablishmentUseCase,
    ) {}

    async handle(request: FastifyRequest, reply: FastifyReply): Promise<void> {
        const result = await this.getEstablishmentUseCase.execute({
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
