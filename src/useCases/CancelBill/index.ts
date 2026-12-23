import { connection } from '@/database/connection';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresBillsRepository } from '@/repositories/implementations/PostgresBillsRepository';
import { PostgresOrderItemsRepository } from '@/repositories/implementations/PostgresOrderItemsRepository';
import { PostgresPaymentsRepository } from '@/repositories/implementations/PostgresPaymentsRepository';
import { CancelBillController } from './CancelBillController';
import { CancelBillUseCase } from './CancelBillUseCase';

const postgresBillsRepository = new PostgresBillsRepository(connection);
const postgresOrderItemsRepository = new PostgresOrderItemsRepository(
    connection,
);
const postgresPaymentsRepository = new PostgresPaymentsRepository(connection);
const knexTransactionProvider = new KnexTransactionProvider(connection);
const cancelBillUseCase = new CancelBillUseCase(
    postgresBillsRepository,
    postgresOrderItemsRepository,
    postgresPaymentsRepository,
    knexTransactionProvider,
);
const cancelBillController = new CancelBillController(cancelBillUseCase);

export { cancelBillController, cancelBillUseCase };
