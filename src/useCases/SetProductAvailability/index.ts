import { connection } from '@/database/connection';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { SetProductAvailabilityController } from './SetProductAvailabilityController';
import { SetProductAvailabilityUseCase } from './SetProductAvailabilityUseCase';

const postgresProductsRepository = new PostgresProductsRepository(connection);
const setProductAvailabilityUseCase = new SetProductAvailabilityUseCase(
    postgresProductsRepository,
);
const setProductAvailabilityController = new SetProductAvailabilityController(
    setProductAvailabilityUseCase,
);

export { setProductAvailabilityController, setProductAvailabilityUseCase };
