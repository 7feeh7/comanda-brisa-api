import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IGetSalesByWaiterReportQueryDTO } from './GetSalesByWaiterReportDTO';
import type { GetSalesByWaiterReportUseCase } from './GetSalesByWaiterReportUseCase';

export class GetSalesByWaiterReportController {
    constructor(
        private readonly getSalesByWaiterReportUseCase: GetSalesByWaiterReportUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Querystring: IGetSalesByWaiterReportQueryDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.getSalesByWaiterReportUseCase.execute({
            ...request.query,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
