import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    ISetTableActiveParamsDTO,
    ISetTableActiveRequestDTO,
} from './SetTableActiveDTO';
import type { SetTableActiveUseCase } from './SetTableActiveUseCase';

export class SetTableActiveController {
    constructor(
        private readonly setTableActiveUseCase: SetTableActiveUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: ISetTableActiveRequestDTO;
            Params: ISetTableActiveParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.setTableActiveUseCase.execute({
            ...request.body,
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
