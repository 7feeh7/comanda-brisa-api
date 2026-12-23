import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    ISetEmployeeActiveParamsDTO,
    ISetEmployeeActiveRequestDTO,
} from './SetEmployeeActiveDTO';
import type { SetEmployeeActiveUseCase } from './SetEmployeeActiveUseCase';

export class SetEmployeeActiveController {
    constructor(
        private readonly setEmployeeActiveUseCase: SetEmployeeActiveUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: ISetEmployeeActiveRequestDTO;
            Params: ISetEmployeeActiveParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.setEmployeeActiveUseCase.execute({
            ...request.body,
            ...request.params,
            employeeId: request.auth.employeeId,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
