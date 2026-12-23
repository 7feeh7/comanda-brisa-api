import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    IUpdateCategoryParamsDTO,
    IUpdateCategoryRequestDTO,
} from './UpdateCategoryDTO';
import type { UpdateCategoryUseCase } from './UpdateCategoryUseCase';

export class UpdateCategoryController {
    constructor(
        private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: IUpdateCategoryRequestDTO;
            Params: IUpdateCategoryParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.updateCategoryUseCase.execute({
            ...request.body,
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
