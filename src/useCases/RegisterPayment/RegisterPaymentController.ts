import type { FastifyReply, FastifyRequest } from 'fastify';
import type {
    IRegisterPaymentParamsDTO,
    IRegisterPaymentRequestDTO,
} from './RegisterPaymentDTO';
import type { RegisterPaymentUseCase } from './RegisterPaymentUseCase';

export class RegisterPaymentController {
    constructor(
        private readonly registerPaymentUseCase: RegisterPaymentUseCase,
    ) {}

    async handle(
        request: FastifyRequest<{
            Body: IRegisterPaymentRequestDTO;
            Params: IRegisterPaymentParamsDTO;
        }>,
        reply: FastifyReply,
    ): Promise<void> {
        const { created } = await this.registerPaymentUseCase.execute({
            ...request.body,
            billId: request.params.id,
            employeeId: request.auth.employeeId,
            establishmentId: request.auth.establishmentId,
        });

        await reply.status(created ? 201 : 200).send();
    }
}
