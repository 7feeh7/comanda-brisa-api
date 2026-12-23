import { env } from '@/config/env';
import { PinoLoggerProvider } from './implementations/PinoLoggerProvider';

export const loggerProvider = new PinoLoggerProvider(env.logLevel);
