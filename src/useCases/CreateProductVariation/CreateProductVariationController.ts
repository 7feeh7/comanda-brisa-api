import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    ICreateProductVariationParamsDTO,
    ICreateProductVariationRequestDTO,
} from './CreateProductVariationDTO';
import type { CreateProductVariationUseCase } from './CreateProductVariationUseCase';

export class CreateProductVariationController {
    constructor(
        private readonly createProductVariationUseCase: CreateProductVariationUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: ICreateProductVariationRequestDTO;
            Params: ICreateProductVariationParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.createProductVariationUseCase.execute({
            ...request.body,
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(201).send();
    }
}
