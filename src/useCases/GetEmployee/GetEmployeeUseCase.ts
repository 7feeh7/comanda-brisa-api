import { NotFoundError } from '@/errors/NotFoundError';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import { toEmployeeResponse } from '@/utils/toEmployeeResponse';
import type {
    IGetEmployeeParamsDTO,
    IGetEmployeeResponseDTO,
} from './GetEmployeeDTO';

export class GetEmployeeUseCase {
    constructor(private readonly employeesRepository: IEmployeesRepository) {}

    async execute({
        id,
        establishmentId,
    }: IGetEmployeeParamsDTO & {
        establishmentId: string;
    }): Promise<IGetEmployeeResponseDTO> {
        const employee = await this.employeesRepository.findById(
            id,
            establishmentId,
        );

        if (!employee) {
            throw new NotFoundError('Funcionário não encontrado');
        }

        return toEmployeeResponse(employee);
    }
}
