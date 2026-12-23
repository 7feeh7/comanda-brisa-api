import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IGetRevenueReportQueryDTO } from './GetRevenueReportDTO';
import type { GetRevenueReportUseCase } from './GetRevenueReportUseCase';

export class GetRevenueReportController {
    constructor(
        private readonly getRevenueReportUseCase: GetRevenueReportUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{ Querystring: IGetRevenueReportQueryDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.getRevenueReportUseCase.execute({
            ...request.query,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
