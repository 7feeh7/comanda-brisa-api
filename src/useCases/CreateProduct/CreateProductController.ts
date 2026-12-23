import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ICreateProductRequestDTO } from './CreateProductDTO';
import type { CreateProductUseCase } from './CreateProductUseCase';

export class CreateProductController {
    constructor(private readonly createProductUseCase: CreateProductUseCase) {}

    async handle(
        request: FastifyRequest<{ Body: ICreateProductRequestDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.createProductUseCase.execute({
            ...request.body,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(201).send();
    }
}
