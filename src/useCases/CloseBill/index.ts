import { connection } from '@/database/connection';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresBillsRepository } from '@/repositories/implementations/PostgresBillsRepository';
import { PostgresOrderItemsRepository } from '@/repositories/implementations/PostgresOrderItemsRepository';
import { PostgresPaymentsRepository } from '@/repositories/implementations/PostgresPaymentsRepository';
import { CloseBillController } from './CloseBillController';
import { CloseBillUseCase } from './CloseBillUseCase';

const postgresBillsRepository = new PostgresBillsRepository(connection);
const postgresOrderItemsRepository = new PostgresOrderItemsRepository(
    connection,
);
const postgresPaymentsRepository = new PostgresPaymentsRepository(connection);
const knexTransactionProvider = new KnexTransactionProvider(connection);
const closeBillUseCase = new CloseBillUseCase(
    postgresBillsRepository,
    postgresOrderItemsRepository,
    postgresPaymentsRepository,
    knexTransactionProvider,
);
const closeBillController = new CloseBillController(closeBillUseCase);

export { closeBillController, closeBillUseCase };
