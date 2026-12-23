import { connection } from '@/database/connection';
import { PostgresReportsRepository } from '@/repositories/implementations/PostgresReportsRepository';
import { GetSalesByWaiterReportController } from './GetSalesByWaiterReportController';
import { GetSalesByWaiterReportUseCase } from './GetSalesByWaiterReportUseCase';

const postgresReportsRepository = new PostgresReportsRepository(connection);
const getSalesByWaiterReportUseCase = new GetSalesByWaiterReportUseCase(
    postgresReportsRepository,
);
const getSalesByWaiterReportController = new GetSalesByWaiterReportController(
    getSalesByWaiterReportUseCase,
);

export { getSalesByWaiterReportController, getSalesByWaiterReportUseCase };
