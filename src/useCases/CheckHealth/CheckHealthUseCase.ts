import { ServiceUnavailableError } from '@/errors/ServiceUnavailableError';
import type { IDatabaseHealthProvider } from '@/providers/IDatabaseHealthProvider';
import type { ICheckHealthResponseDTO } from './CheckHealthDTO';

export class CheckHealthUseCase {
    constructor(
        private readonly databaseHealthProvider: IDatabaseHealthProvider,
    ) {}

    async execute(): Promise<ICheckHealthResponseDTO> {
        try {
            await this.databaseHealthProvider.ensureAvailable();
        } catch (error) {
            throw new ServiceUnavailableError('Banco de dados indisponível', {
                cause: error,
            });
        }

        return { status: 'ok', database: 'ok' };
    }
}
