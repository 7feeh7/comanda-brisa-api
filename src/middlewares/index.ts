import { loggerProvider } from '@/providers/loggerProvider';
import { createErrorHandler } from './errorHandler';
import { createHttpLogger } from './httpLogger';

const errorHandler = createErrorHandler(loggerProvider);
const httpLogger = createHttpLogger(loggerProvider);

export { notFoundHandler } from './notFoundHandler';
export { errorHandler, httpLogger };
