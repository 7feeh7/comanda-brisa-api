import { connection } from '@/database/connection';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresOrderItemsRepository } from '@/repositories/implementations/PostgresOrderItemsRepository';
import { DeliverOrderItemsController } from './DeliverOrderItemsController';
import { DeliverOrderItemsUseCase } from './DeliverOrderItemsUseCase';

const postgresOrderItemsRepository = new PostgresOrderItemsRepository(
    connection,
);
const knexTransactionProvider = new KnexTransactionProvider(connection);
const deliverOrderItemsUseCase = new DeliverOrderItemsUseCase(
    postgresOrderItemsRepository,
    knexTransactionProvider,
);
const deliverOrderItemsController = new DeliverOrderItemsController(
    deliverOrderItemsUseCase,
);

export { deliverOrderItemsController, deliverOrderItemsUseCase };
