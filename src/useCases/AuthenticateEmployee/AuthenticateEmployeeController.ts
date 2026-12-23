import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IAuthenticateEmployeeRequestDTO } from './AuthenticateEmployeeDTO';
import type { AuthenticateEmployeeUseCase } from './AuthenticateEmployeeUseCase';

export class AuthenticateEmployeeController {
    constructor(
        private readonly authenticateEmployeeUseCase: AuthenticateEmployeeUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{ Body: IAuthenticateEmployeeRequestDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.authenticateEmployeeUseCase.execute({
            ...request.body,
        });

        await reply.status(200).send(result);
    }
}
