import { connection } from '@/database/connection';
import { PostgresBillsRepository } from '@/repositories/implementations/PostgresBillsRepository';
import { PostgresEstablishmentsRepository } from '@/repositories/implementations/PostgresEstablishmentsRepository';
import { PostgresOrdersRepository } from '@/repositories/implementations/PostgresOrdersRepository';
import { PostgresPaymentsRepository } from '@/repositories/implementations/PostgresPaymentsRepository';
import { GetBillController } from './GetBillController';
import { GetBillUseCase } from './GetBillUseCase';

const postgresBillsRepository = new PostgresBillsRepository(connection);
const postgresOrdersRepository = new PostgresOrdersRepository(connection);
const postgresPaymentsRepository = new PostgresPaymentsRepository(connection);
const postgresEstablishmentsRepository = new PostgresEstablishmentsRepository(
    connection,
);
const getBillUseCase = new GetBillUseCase(
    postgresBillsRepository,
    postgresOrdersRepository,
    postgresPaymentsRepository,
    postgresEstablishmentsRepository,
);
const getBillController = new GetBillController(getBillUseCase);

export { getBillController, getBillUseCase };
