import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IGetEmployeeParamsDTO } from './GetEmployeeDTO';
import type { GetEmployeeUseCase } from './GetEmployeeUseCase';

export class GetEmployeeController {
    constructor(private readonly getEmployeeUseCase: GetEmployeeUseCase) {}

    async handle(
        request: FastifyRequest<{ Params: IGetEmployeeParamsDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.getEmployeeUseCase.execute({
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
