import { NotFoundError } from '@/errors/NotFoundError';
import type { IHashProvider } from '@/providers/IHashProvider';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import { validatePin } from '@/rules/validatePin';

export class ResetOwnerPinUseCase {
    constructor(
        private readonly employeesRepository: IEmployeesRepository,
        private readonly hashProvider: IHashProvider,
    ) {}

    async execute({
        phone,
        pin,
    }: {
        phone: string;
        pin: string;
    }): Promise<void> {
        validatePin(pin, 'OWNER');

        const employee = await this.employeesRepository.findByPhone(phone);

        if (employee?.role !== 'OWNER') {
            throw new NotFoundError('Nenhum dono cadastrado com esse telefone');
        }

        await this.employeesRepository.resetPin(
            employee.id,
            employee.establishmentId,
            await this.hashProvider.hash(pin),
        );
    }
}
