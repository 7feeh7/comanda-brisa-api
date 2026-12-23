import { connection } from '@/database/connection';
import { PostgresReportsRepository } from '@/repositories/implementations/PostgresReportsRepository';
import { GetRevenueReportController } from './GetRevenueReportController';
import { GetRevenueReportUseCase } from './GetRevenueReportUseCase';

const postgresReportsRepository = new PostgresReportsRepository(connection);
const getRevenueReportUseCase = new GetRevenueReportUseCase(
    postgresReportsRepository,
);
const getRevenueReportController = new GetRevenueReportController(
    getRevenueReportUseCase,
);

export { getRevenueReportController, getRevenueReportUseCase };
