import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IGetProductParamsDTO } from './GetProductDTO';
import type { GetProductUseCase } from './GetProductUseCase';

export class GetProductController {
    constructor(private readonly getProductUseCase: GetProductUseCase) {}

    async handle(
        request: FastifyRequest<{ Params: IGetProductParamsDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.getProductUseCase.execute({
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
