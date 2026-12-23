import { connection } from '@/database/connection';
import { KnexDatabaseHealthProvider } from '@/providers/implementations/KnexDatabaseHealthProvider';
import { CheckHealthController } from './CheckHealthController';
import { CheckHealthUseCase } from './CheckHealthUseCase';

const knexDatabaseHealthProvider = new KnexDatabaseHealthProvider(connection);
const checkHealthUseCase = new CheckHealthUseCase(knexDatabaseHealthProvider);
const checkHealthController = new CheckHealthController(checkHealthUseCase);

export { checkHealthController, checkHealthUseCase };
