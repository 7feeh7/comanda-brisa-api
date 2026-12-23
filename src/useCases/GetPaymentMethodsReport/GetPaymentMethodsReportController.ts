import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IGetPaymentMethodsReportQueryDTO } from './GetPaymentMethodsReportDTO';
import type { GetPaymentMethodsReportUseCase } from './GetPaymentMethodsReportUseCase';

export class GetPaymentMethodsReportController {
    constructor(
        private readonly getPaymentMethodsReportUseCase: GetPaymentMethodsReportUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Querystring: IGetPaymentMethodsReportQueryDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.getPaymentMethodsReportUseCase.execute({
            ...request.query,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
