import { connection } from '@/database/connection';
import { PostgresOrderItemsRepository } from '@/repositories/implementations/PostgresOrderItemsRepository';
import { ListOrderItemsController } from './ListOrderItemsController';
import { ListOrderItemsUseCase } from './ListOrderItemsUseCase';

const postgresOrderItemsRepository = new PostgresOrderItemsRepository(
    connection,
);
const listOrderItemsUseCase = new ListOrderItemsUseCase(
    postgresOrderItemsRepository,
);
const listOrderItemsController = new ListOrderItemsController(
    listOrderItemsUseCase,
);

export { listOrderItemsController, listOrderItemsUseCase };
