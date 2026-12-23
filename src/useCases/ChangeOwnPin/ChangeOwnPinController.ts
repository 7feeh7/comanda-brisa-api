import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IChangeOwnPinRequestDTO } from './ChangeOwnPinDTO';
import type { ChangeOwnPinUseCase } from './ChangeOwnPinUseCase';

export class ChangeOwnPinController {
    constructor(private readonly changeOwnPinUseCase: ChangeOwnPinUseCase) {}

    async handle(
        request: FastifyRequest<{ Body: IChangeOwnPinRequestDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.changeOwnPinUseCase.execute({
            ...request.body,
            employeeId: request.auth.employeeId,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
