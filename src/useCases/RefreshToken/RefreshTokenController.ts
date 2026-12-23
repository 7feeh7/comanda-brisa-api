import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IRefreshTokenRequestDTO } from './RefreshTokenDTO';
import type { RefreshTokenUseCase } from './RefreshTokenUseCase';

export class RefreshTokenController {
    constructor(private readonly refreshTokenUseCase: RefreshTokenUseCase) {}

    async handle(
        request: FastifyRequest<{ Body: IRefreshTokenRequestDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.refreshTokenUseCase.execute({
            ...request.body,
        });

        await reply.status(200).send(result);
    }
}
