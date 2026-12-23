import { ForbiddenError } from '@/errors/ForbiddenError';
import type { IEmployeesRepository } from '@/repositories/IEmployeesRepository';

/**
 * Confere no banco, e não só no token, se quem chama ainda é dono: um dono recém-removido
 * tem token válido por alguns minutos e poderia desfazer a própria remoção.
 */
export async function ensureActiveOwner(
    employeesRepository: IEmployeesRepository,
    employeeId: string,
    establishmentId: string,
): Promise<void> {
    const requester = await employeesRepository.findById(
        employeeId,
        establishmentId,
    );

    if (!requester?.active || requester.role !== 'OWNER') {
        throw new ForbiddenError('Seu perfil não tem permissão para esta ação');
    }
}
