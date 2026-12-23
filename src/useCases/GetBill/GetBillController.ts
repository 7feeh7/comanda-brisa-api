import type { FastifyReply, FastifyRequest } from 'fastify';
import type { IGetBillParamsDTO } from './GetBillDTO';
import type { GetBillUseCase } from './GetBillUseCase';

export class GetBillController {
    constructor(private readonly getBillUseCase: GetBillUseCase) {}

    async handle(
        request: FastifyRequest<{ Params: IGetBillParamsDTO }>,
        reply: FastifyReply,
    ): Promise<void> {
        const result = await this.getBillUseCase.execute({
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send(result);
    }
}
