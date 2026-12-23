import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ICreateTableRequestDTO } from './CreateTableDTO';
import type { CreateTableUseCase } from './CreateTableUseCase';

export class CreateTableController {
    constructor(private readonly createTableUseCase: CreateTableUseCase) {}

    async handle(
        request: FastifyRequest<{ Body: ICreateTableRequestDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.createTableUseCase.execute({
            ...request.body,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(201).send();
    }
}
