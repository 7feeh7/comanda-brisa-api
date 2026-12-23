import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IGetBestSellersReportQueryDTO } from './GetBestSellersReportDTO';
import type { GetBestSellersReportUseCase } from './GetBestSellersReportUseCase';

export class GetBestSellersReportController {
    constructor(
        private readonly getBestSellersReportUseCase: GetBestSellersReportUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{ Querystring: IGetBestSellersReportQueryDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.getBestSellersReportUseCase.execute({
            ...request.query,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
