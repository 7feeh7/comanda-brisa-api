import { connection } from '@/database/connection';
import { PostgresOrdersRepository } from '@/repositories/implementations/PostgresOrdersRepository';
import { GetOrderController } from './GetOrderController';
import { GetOrderUseCase } from './GetOrderUseCase';

const postgresOrdersRepository = new PostgresOrdersRepository(connection);
const getOrderUseCase = new GetOrderUseCase(postgresOrdersRepository);
const getOrderController = new GetOrderController(getOrderUseCase);

export { getOrderController, getOrderUseCase };
