import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IMarkOrderItemReadyParamsDTO } from './MarkOrderItemReadyDTO';
import type { MarkOrderItemReadyUseCase } from './MarkOrderItemReadyUseCase';

export class MarkOrderItemReadyController {
    constructor(
        private readonly markOrderItemReadyUseCase: MarkOrderItemReadyUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{ Params: IMarkOrderItemReadyParamsDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.markOrderItemReadyUseCase.execute({
            ...request.params,
            ...request.auth,
        });

        await reply.status(200).send();
    }
}
