import type { FastifyReply, FastifyRequest } from 'fastify';
import type { GetProfileUseCase } from './GetProfileUseCase';

export class GetProfileController {
    constructor(private readonly getProfileUseCase: GetProfileUseCase) {}

    async handle(request: FastifyRequest, reply: FastifyReply): Promise<void> {
        const result = await this.getProfileUseCase.execute({
            employeeId: request.auth.employeeId,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
