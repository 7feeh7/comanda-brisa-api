import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    IUpdateProductParamsDTO,
    IUpdateProductRequestDTO,
} from './UpdateProductDTO';
import type { UpdateProductUseCase } from './UpdateProductUseCase';

export class UpdateProductController {
    constructor(private readonly updateProductUseCase: UpdateProductUseCase) {}

    async handle(
        request: FastifyRequest<{
            Body: IUpdateProductRequestDTO;
            Params: IUpdateProductParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.updateProductUseCase.execute({
            ...request.body,
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
