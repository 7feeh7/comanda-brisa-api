import type { FastifyReply, FastifyRequest } from 'fastify';
import type { CheckHealthUseCase } from './CheckHealthUseCase';

export class CheckHealthController {
    constructor(private readonly checkHealthUseCase: CheckHealthUseCase) {}

    async handle(_request: FastifyRequest, reply: FastifyReply): Promise<void> {
        const result = await this.checkHealthUseCase.execute();

        await reply.status(200).send(result);
    }
}
