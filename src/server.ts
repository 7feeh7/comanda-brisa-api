import { app } from './app';
import { env } from './config/env';
import { loggerProvider } from './providers/loggerProvider';

const STOP_SIGNALS = ['SIGINT', 'SIGTERM'] as const;

const FORCE_CLOSE_AFTER_MS = 3000;

let isShuttingDown = false;

async function shutdown(signal: NodeJS.Signals): Promise<void> {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;
    loggerProvider.info('Encerrando o servidor', { signal });

    setTimeout(
        () => app.server.closeAllConnections(),
        FORCE_CLOSE_AFTER_MS,
    ).unref();

    try {
        await app.close();
        loggerProvider.info('Servidor encerrado');
        process.exit(0);
    } catch (error) {
        loggerProvider.error('Falha ao encerrar o servidor', { err: error });
        process.exit(1);
    }
}

async function main(): Promise<void> {
    for (const signal of STOP_SIGNALS) {
        process.on(signal, shutdown);
    }

    try {
        const address = await app.listen({ port: env.port, host: '0.0.0.0' });

        loggerProvider.info('Servidor no ar', {
            address,
            docs: `http://localhost:${env.port}/docs`,
        });
    } catch (error) {
        loggerProvider.error('Falha ao subir o servidor', { err: error });
        process.exit(1);
    }
}

main();
