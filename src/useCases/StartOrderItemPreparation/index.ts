import { connection } from '@/database/connection';
import { PostgresOrderItemsRepository } from '@/repositories/implementations/PostgresOrderItemsRepository';
import { StartOrderItemPreparationController } from './StartOrderItemPreparationController';
import { StartOrderItemPreparationUseCase } from './StartOrderItemPreparationUseCase';

const postgresOrderItemsRepository = new PostgresOrderItemsRepository(
    connection,
);
const startOrderItemPreparationUseCase = new StartOrderItemPreparationUseCase(
    postgresOrderItemsRepository,
);
const startOrderItemPreparationController =
    new StartOrderItemPreparationController(startOrderItemPreparationUseCase);

export {
    startOrderItemPreparationController,
    startOrderItemPreparationUseCase,
};
