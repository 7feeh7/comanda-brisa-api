import { connection } from '@/database/connection';
import { KnexTransactionProvider } from '@/providers/implementations/KnexTransactionProvider';
import { PostgresBillsRepository } from '@/repositories/implementations/PostgresBillsRepository';
import { PostgresEstablishmentsRepository } from '@/repositories/implementations/PostgresEstablishmentsRepository';
import { PostgresOrderItemsRepository } from '@/repositories/implementations/PostgresOrderItemsRepository';
import { PostgresPaymentsRepository } from '@/repositories/implementations/PostgresPaymentsRepository';
import { RegisterPaymentController } from './RegisterPaymentController';
import { RegisterPaymentUseCase } from './RegisterPaymentUseCase';

const postgresBillsRepository = new PostgresBillsRepository(connection);
const postgresOrderItemsRepository = new PostgresOrderItemsRepository(
    connection,
);
const postgresPaymentsRepository = new PostgresPaymentsRepository(connection);
const postgresEstablishmentsRepository = new PostgresEstablishmentsRepository(
    connection,
);
const knexTransactionProvider = new KnexTransactionProvider(connection);
const registerPaymentUseCase = new RegisterPaymentUseCase(
    postgresBillsRepository,
    postgresOrderItemsRepository,
    postgresPaymentsRepository,
    postgresEstablishmentsRepository,
    knexTransactionProvider,
);
const registerPaymentController = new RegisterPaymentController(
    registerPaymentUseCase,
);

export { registerPaymentController, registerPaymentUseCase };
