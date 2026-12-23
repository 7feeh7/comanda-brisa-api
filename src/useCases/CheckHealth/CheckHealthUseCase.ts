import type { ICheckHealthResponseDTO } from './CheckHealthDTO';

export class CheckHealthUseCase {
    async execute(): Promise<ICheckHealthResponseDTO> {
        return { status: 'ok' };
    }
}
