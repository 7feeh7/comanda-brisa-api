import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    ICancelOrderItemParamsDTO,
    ICancelOrderItemRequestDTO,
} from './CancelOrderItemDTO';
import type { CancelOrderItemUseCase } from './CancelOrderItemUseCase';

export class CancelOrderItemController {
    constructor(
        private readonly cancelOrderItemUseCase: CancelOrderItemUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: ICancelOrderItemRequestDTO;
            Params: ICancelOrderItemParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.cancelOrderItemUseCase.execute({
            ...request.body,
            ...request.params,
            ...request.auth,
        });

        await reply.status(200).send();
    }
}
