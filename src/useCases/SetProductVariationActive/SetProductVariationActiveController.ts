import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    ISetProductVariationActiveParamsDTO,
    ISetProductVariationActiveRequestDTO,
} from './SetProductVariationActiveDTO';
import type { SetProductVariationActiveUseCase } from './SetProductVariationActiveUseCase';

export class SetProductVariationActiveController {
    constructor(
        private readonly setProductVariationActiveUseCase: SetProductVariationActiveUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: ISetProductVariationActiveRequestDTO;
            Params: ISetProductVariationActiveParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.setProductVariationActiveUseCase.execute({
            ...request.body,
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
