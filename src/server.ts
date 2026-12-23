import { app } from './app';
import { env } from './config/env';
import { loggerProvider } from './providers/loggerProvider';

async function main(): Promise<void> {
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
