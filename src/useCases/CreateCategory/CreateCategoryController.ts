import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ICreateCategoryRequestDTO } from './CreateCategoryDTO';
import type { CreateCategoryUseCase } from './CreateCategoryUseCase';

export class CreateCategoryController {
    constructor(
        private readonly createCategoryUseCase: CreateCategoryUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{ Body: ICreateCategoryRequestDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.createCategoryUseCase.execute({
            ...request.body,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(201).send();
    }
}
