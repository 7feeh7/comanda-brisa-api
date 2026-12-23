import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IStartOrderItemPreparationParamsDTO } from './StartOrderItemPreparationDTO';
import type { StartOrderItemPreparationUseCase } from './StartOrderItemPreparationUseCase';

export class StartOrderItemPreparationController {
    constructor(
        private readonly startOrderItemPreparationUseCase: StartOrderItemPreparationUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Params: IStartOrderItemPreparationParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.startOrderItemPreparationUseCase.execute({
            ...request.params,
            ...request.auth,
        });

        await reply.status(200).send();
    }
}
