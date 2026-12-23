import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';
import { toEmployeeResponse } from '@/utils/toEmployeeResponse';
import type {
    IListEmployeesQueryDTO,
    IListEmployeesResponseDTO,
} from './ListEmployeesDTO';

export class ListEmployeesUseCase {
    constructor(private readonly employeesRepository: IEmployeesRepository) {}

    async execute({
        establishmentId,
        active,
        role,
    }: IListEmployeesQueryDTO & {
        establishmentId: string;
    }): Promise<IListEmployeesResponseDTO> {
        const employees = await this.employeesRepository.list(establishmentId, {
            active,
            role,
        });

        return employees.map(toEmployeeResponse);
    }
}
