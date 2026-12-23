import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IListEmployeesQueryDTO } from './ListEmployeesDTO';
import type { ListEmployeesUseCase } from './ListEmployeesUseCase';

export class ListEmployeesController {
    constructor(private readonly listEmployeesUseCase: ListEmployeesUseCase) {}

    async handle(
        request: FastifyRequest<{ Querystring: IListEmployeesQueryDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.listEmployeesUseCase.execute({
            ...request.query,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
