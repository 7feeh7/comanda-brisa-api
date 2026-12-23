import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ICreateOrderRequestDTO } from './CreateOrderDTO';
import type { CreateOrderUseCase } from './CreateOrderUseCase';

export class CreateOrderController {
    constructor(private readonly createOrderUseCase: CreateOrderUseCase) {}

    async handle(
        request: FastifyRequest<{ Body: ICreateOrderRequestDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const { created } = await this.createOrderUseCase.execute({
            ...request.body,
            employeeId: request.auth.employeeId,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(created ? 201 : 200).send();
    }
}
