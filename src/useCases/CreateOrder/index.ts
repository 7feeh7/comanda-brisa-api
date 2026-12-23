import { connection } from '@/database/connection';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresBillsRepository } from '@/repositories/implementations/PostgresBillsRepository';
import { PostgresOrdersRepository } from '@/repositories/implementations/PostgresOrdersRepository';
import { PostgresProductsRepository } from '@/repositories/implementations/PostgresProductsRepository';
import { PostgresTablesRepository } from '@/repositories/implementations/PostgresTablesRepository';
import { CreateOrderController } from './CreateOrderController';
import { CreateOrderUseCase } from './CreateOrderUseCase';

const postgresTablesRepository = new PostgresTablesRepository(connection);
const postgresBillsRepository = new PostgresBillsRepository(connection);
const postgresOrdersRepository = new PostgresOrdersRepository(connection);
const postgresProductsRepository = new PostgresProductsRepository(connection);
const knexTransactionProvider = new KnexTransactionProvider(connection);
const createOrderUseCase = new CreateOrderUseCase(
    postgresTablesRepository,
    postgresBillsRepository,
    postgresOrdersRepository,
    postgresProductsRepository,
    knexTransactionProvider,
);
const createOrderController = new CreateOrderController(createOrderUseCase);

export { createOrderController, createOrderUseCase };
