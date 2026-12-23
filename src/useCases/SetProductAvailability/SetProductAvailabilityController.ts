import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    ISetProductAvailabilityParamsDTO,
    ISetProductAvailabilityRequestDTO,
} from './SetProductAvailabilityDTO';
import type { SetProductAvailabilityUseCase } from './SetProductAvailabilityUseCase';

export class SetProductAvailabilityController {
    constructor(
        private readonly setProductAvailabilityUseCase: SetProductAvailabilityUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: ISetProductAvailabilityRequestDTO;
            Params: ISetProductAvailabilityParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        await this.setProductAvailabilityUseCase.execute({
            ...request.body,
            ...request.params,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(200).send();
    }
}
