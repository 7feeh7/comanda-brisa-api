import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    ISetCategoryActiveParamsDTO,
    ISetCategoryActiveRequestDTO,
} from './SetCategoryActiveDTO';
import type { SetCategoryActiveUseCase } from './SetCategoryActiveUseCase';

export class SetCategoryActiveController {
    constructor(
        private readonly setCategoryActiveUseCase: SetCategoryActiveUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: ISetCategoryActiveRequestDTO;
            Params: ISetCategoryActiveParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.setCategoryActiveUseCase.execute({
            ...request.body,
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
