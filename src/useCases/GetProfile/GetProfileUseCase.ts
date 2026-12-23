import { NotFoundError } from '@/errors/NotFoundError';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import type { IEstablishmentsRepository } from '@/repositories/IEstablishmentsRepository';
import type { IGetProfileResponseDTO } from './GetProfileDTO';

export class GetProfileUseCase {
    constructor(
        private readonly employeesRepository: IEmployeesRepository,
        private readonly establishmentsRepository: IEstablishmentsRepository,
    ) {}

    async execute({
        employeeId,
        establishmentId,
    }: {
        employeeId: string;
        establishmentId: string;
    }): Promise<IGetProfileResponseDTO> {
        const employee = await this.employeesRepository.findById(
            employeeId,
            establishmentId,
        );
        const establishment =
            await this.establishmentsRepository.findById(establishmentId);

        if (!employee || !establishment) {
            throw new NotFoundError('Funcionário não encontrado');
        }

        return {
            id: employee.id,
            name: employee.name,
            phone: employee.phone,
            role: employee.role,
            establishment: { id: establishment.id, name: establishment.name },
        };
    }
}
