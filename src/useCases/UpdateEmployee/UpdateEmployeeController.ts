import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    IUpdateEmployeeParamsDTO,
    IUpdateEmployeeRequestDTO,
} from './UpdateEmployeeDTO';
import type { UpdateEmployeeUseCase } from './UpdateEmployeeUseCase';

export class UpdateEmployeeController {
    constructor(
        private readonly updateEmployeeUseCase: UpdateEmployeeUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: IUpdateEmployeeRequestDTO;
            Params: IUpdateEmployeeParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.updateEmployeeUseCase.execute({
            ...request.body,
            ...request.params,
            employeeId: request.auth.employeeId,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
