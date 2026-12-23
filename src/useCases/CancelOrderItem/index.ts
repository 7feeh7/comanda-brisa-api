import { connection } from '@/database/connection';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresBillsRepository } from '@/repositories/implementations/PostgresBillsRepository';
import { PostgresOrderItemsRepository } from '@/repositories/implementations/PostgresOrderItemsRepository';
import { PostgresPaymentsRepository } from '@/repositories/implementations/PostgresPaymentsRepository';
import { CancelOrderItemController } from './CancelOrderItemController';
import { CancelOrderItemUseCase } from './CancelOrderItemUseCase';

const postgresOrderItemsRepository = new PostgresOrderItemsRepository(
    connection,
);
const postgresBillsRepository = new PostgresBillsRepository(connection);
const postgresPaymentsRepository = new PostgresPaymentsRepository(connection);
const knexTransactionProvider = new KnexTransactionProvider(connection);
const cancelOrderItemUseCase = new CancelOrderItemUseCase(
    postgresOrderItemsRepository,
    postgresBillsRepository,
    postgresPaymentsRepository,
    knexTransactionProvider,
);
const cancelOrderItemController = new CancelOrderItemController(
    cancelOrderItemUseCase,
);

export { cancelOrderItemController, cancelOrderItemUseCase };
