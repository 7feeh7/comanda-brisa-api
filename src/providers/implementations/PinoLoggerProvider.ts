import pino, { type Logger } from 'pino';
import type { ILoggerProvider, LogContext } from '../ILoggerProvider';

export class PinoLoggerProvider implements ILoggerProvider {
    private readonly logger: Logger;

    constructor(level: string) {
        this.logger = pino({ level });
    }

    info(message: string, context: LogContext = {}): void {
        this.logger.info(context, message);
    }

    warn(message: string, context: LogContext = {}): void {
        this.logger.warn(context, message);
    }

    error(message: string, context: LogContext = {}): void {
        this.logger.error(context, message);
    }
}
