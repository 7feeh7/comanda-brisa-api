import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ICancelBillParamsDTO } from './CancelBillDTO';
import type { CancelBillUseCase } from './CancelBillUseCase';

export class CancelBillController {
    constructor(private readonly cancelBillUseCase: CancelBillUseCase) {}

    async handle(
        request: FastifyRequest<{ Params: ICancelBillParamsDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.cancelBillUseCase.execute({
            ...request.params,
            employeeId: request.auth.employeeId,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
