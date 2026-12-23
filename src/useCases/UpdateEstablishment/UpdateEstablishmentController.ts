import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IUpdateEstablishmentRequestDTO } from './UpdateEstablishmentDTO';
import type { UpdateEstablishmentUseCase } from './UpdateEstablishmentUseCase';

export class UpdateEstablishmentController {
    constructor(
        private readonly updateEstablishmentUseCase: UpdateEstablishmentUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{ Body: IUpdateEstablishmentRequestDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.updateEstablishmentUseCase.execute({
            ...request.body,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
