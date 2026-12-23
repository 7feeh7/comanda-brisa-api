import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    IUpdateTableParamsDTO,
    IUpdateTableRequestDTO,
} from './UpdateTableDTO';
import type { UpdateTableUseCase } from './UpdateTableUseCase';

export class UpdateTableController {
    constructor(private readonly updateTableUseCase: UpdateTableUseCase) {}

    async handle(
        request: FastifyRequest<{
            Body: IUpdateTableRequestDTO;
            Params: IUpdateTableParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.updateTableUseCase.execute({
            ...request.body,
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
