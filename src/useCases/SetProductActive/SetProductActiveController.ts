import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    ISetProductActiveParamsDTO,
    ISetProductActiveRequestDTO,
} from './SetProductActiveDTO';
import type { SetProductActiveUseCase } from './SetProductActiveUseCase';

export class SetProductActiveController {
    constructor(
        private readonly setProductActiveUseCase: SetProductActiveUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: ISetProductActiveRequestDTO;
            Params: ISetProductActiveParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.setProductActiveUseCase.execute({
            ...request.body,
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
