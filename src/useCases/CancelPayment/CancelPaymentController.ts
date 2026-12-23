import type { FastifyReply, FastifyRequest } from 'fastify';
import type { ICancelPaymentParamsDTO } from './CancelPaymentDTO';
import type { CancelPaymentUseCase } from './CancelPaymentUseCase';

export class CancelPaymentController {
    constructor(private readonly cancelPaymentUseCase: CancelPaymentUseCase) {}

    async handle(
        request: FastifyRequest<{ Params: ICancelPaymentParamsDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.cancelPaymentUseCase.execute({
            ...request.params,
            employeeId: request.auth.employeeId,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
