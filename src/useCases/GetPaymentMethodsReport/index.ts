import { connection } from '@/database/connection';
import { PostgresReportsRepository } from '@/repositories/implementations/PostgresReportsRepository';
import { GetPaymentMethodsReportController } from './GetPaymentMethodsReportController';
import { GetPaymentMethodsReportUseCase } from './GetPaymentMethodsReportUseCase';

const postgresReportsRepository = new PostgresReportsRepository(connection);
const getPaymentMethodsReportUseCase = new GetPaymentMethodsReportUseCase(
    postgresReportsRepository,
);
const getPaymentMethodsReportController = new GetPaymentMethodsReportController(
    getPaymentMethodsReportUseCase,
);

export { getPaymentMethodsReportController, getPaymentMethodsReportUseCase };
