import { loggerProvider } from '@/providers/loggerProvider';
import { tokenProvider } from '@/providers/tokenProvider';
import { createEnsureAuthenticated } from './ensureAuthenticated';
import { createErrorHandler } from './errorHandler';
import { createHttpLogger } from './httpLogger';

const errorHandler = createErrorHandler(loggerProvider);
const httpLogger = createHttpLogger(loggerProvider);
const ensureAuthenticated = createEnsureAuthenticated(tokenProvider);

export { ensureAccessDeclared } from './ensureAccessDeclared';
export { ensureRole } from './ensureRole';
export { notFoundHandler } from './notFoundHandler';
export { ensureAuthenticated, errorHandler, httpLogger };
