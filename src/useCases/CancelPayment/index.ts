import { connection } from '@/database/connection';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresBillsRepository } from '@/repositories/implementations/PostgresBillsRepository';
import { PostgresPaymentsRepository } from '@/repositories/implementations/PostgresPaymentsRepository';
import { CancelPaymentController } from './CancelPaymentController';
import { CancelPaymentUseCase } from './CancelPaymentUseCase';

const postgresBillsRepository = new PostgresBillsRepository(connection);
const postgresPaymentsRepository = new PostgresPaymentsRepository(connection);
const knexTransactionProvider = new KnexTransactionProvider(connection);
const cancelPaymentUseCase = new CancelPaymentUseCase(
    postgresBillsRepository,
    postgresPaymentsRepository,
    knexTransactionProvider,
);
const cancelPaymentController = new CancelPaymentController(
    cancelPaymentUseCase,
);

export { cancelPaymentController, cancelPaymentUseCase };
