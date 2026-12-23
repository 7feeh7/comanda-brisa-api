import { connection } from '@/database/connection';
import { PostgresOrderItemsRepository } from '@/repositories/implementations/PostgresOrderItemsRepository';
import { MarkOrderItemReadyController } from './MarkOrderItemReadyController';
import { MarkOrderItemReadyUseCase } from './MarkOrderItemReadyUseCase';

const postgresOrderItemsRepository = new PostgresOrderItemsRepository(
    connection,
);
const markOrderItemReadyUseCase = new MarkOrderItemReadyUseCase(
    postgresOrderItemsRepository,
);
const markOrderItemReadyController = new MarkOrderItemReadyController(
    markOrderItemReadyUseCase,
);

export { markOrderItemReadyController, markOrderItemReadyUseCase };
