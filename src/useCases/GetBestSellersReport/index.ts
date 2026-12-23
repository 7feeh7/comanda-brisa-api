import { connection } from '@/database/connection';
import { PostgresReportsRepository } from '@/repositories/implementations/PostgresReportsRepository';
import { GetBestSellersReportController } from './GetBestSellersReportController';
import { GetBestSellersReportUseCase } from './GetBestSellersReportUseCase';

const postgresReportsRepository = new PostgresReportsRepository(connection);
const getBestSellersReportUseCase = new GetBestSellersReportUseCase(
    postgresReportsRepository,
);
const getBestSellersReportController = new GetBestSellersReportController(
    getBestSellersReportUseCase,
);

export { getBestSellersReportController, getBestSellersReportUseCase };
