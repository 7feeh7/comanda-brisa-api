import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ICloseBillParamsDTO } from './CloseBillDTO';
import type { CloseBillUseCase } from './CloseBillUseCase';

export class CloseBillController {
    constructor(private readonly closeBillUseCase: CloseBillUseCase) {}

    async handle(
        request: FastifyRequest<{ Params: ICloseBillParamsDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.closeBillUseCase.execute({
            ...request.params,
            employeeId: request.auth.employeeId,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
