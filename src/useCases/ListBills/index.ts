import { connection } from '@/database/connection';
import { PostgresBillsRepository } from '@/repositories/implementations/PostgresBillsRepository';
import { ListBillsController } from './ListBillsController';
import { ListBillsUseCase } from './ListBillsUseCase';

const postgresBillsRepository = new PostgresBillsRepository(connection);
const listBillsUseCase = new ListBillsUseCase(postgresBillsRepository);
const listBillsController = new ListBillsController(listBillsUseCase);

export { listBillsController, listBillsUseCase };
