import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    IResetEmployeePinParamsDTO,
    IResetEmployeePinRequestDTO,
} from './ResetEmployeePinDTO';
import type { ResetEmployeePinUseCase } from './ResetEmployeePinUseCase';

export class ResetEmployeePinController {
    constructor(
        private readonly resetEmployeePinUseCase: ResetEmployeePinUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: IResetEmployeePinRequestDTO;
            Params: IResetEmployeePinParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.resetEmployeePinUseCase.execute({
            ...request.body,
            ...request.params,
            employeeId: request.auth.employeeId,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
