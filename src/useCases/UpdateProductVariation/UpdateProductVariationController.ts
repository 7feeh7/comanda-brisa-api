import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    IUpdateProductVariationParamsDTO,
    IUpdateProductVariationRequestDTO,
} from './UpdateProductVariationDTO';
import type { UpdateProductVariationUseCase } from './UpdateProductVariationUseCase';

export class UpdateProductVariationController {
    constructor(
        private readonly updateProductVariationUseCase: UpdateProductVariationUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: IUpdateProductVariationRequestDTO;
            Params: IUpdateProductVariationParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.updateProductVariationUseCase.execute({
            ...request.body,
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
