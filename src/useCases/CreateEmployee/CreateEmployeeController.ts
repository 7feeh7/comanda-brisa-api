import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ICreateEmployeeRequestDTO } from './CreateEmployeeDTO';
import type { CreateEmployeeUseCase } from './CreateEmployeeUseCase';

export class CreateEmployeeController {
    constructor(
        private readonly createEmployeeUseCase: CreateEmployeeUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{ Body: ICreateEmployeeRequestDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.createEmployeeUseCase.execute({
            ...request.body,
            employeeId: request.auth.employeeId,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(201).send();
    }
}
