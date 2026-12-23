import { CheckHealthController } from './CheckHealthController';
import { CheckHealthUseCase } from './CheckHealthUseCase';

const checkHealthUseCase = new CheckHealthUseCase();
const checkHealthController = new CheckHealthController(checkHealthUseCase);

export { checkHealthController, checkHealthUseCase };
