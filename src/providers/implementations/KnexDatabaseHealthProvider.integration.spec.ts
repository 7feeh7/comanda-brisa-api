import { type AddressInfo, createServer, type Socket } from 'node:net';
import { knex } from 'knex';
import { describe, expect, it } from 'vitest';
import knexConfig from '@/database/knexfile';
import { KnexDatabaseHealthProvider } from './KnexDatabaseHealthProvider';

const MAX_WAIT_MS = 7000;

describe('KnexDatabaseHealthProvider', () => {
    it(
        'desiste em poucos segundos quando o banco aceita a conexão e não responde',
        async () => {
            const sockets: Socket[] = [];
            const silentServer = createServer((socket) => {
                sockets.push(socket.on('error', () => undefined));
            });
            await new Promise<void>((resolve) =>
                silentServer.listen(0, '127.0.0.1', resolve),
            );
            const { port } = silentServer.address() as AddressInfo;
            const connection = knex({
                ...knexConfig,
                connection: {
                    ...(knexConfig.connection as object),
                    host: '127.0.0.1',
                    port,
                },
            });
            const sut = new KnexDatabaseHealthProvider(connection);

            try {
                await expect(sut.ensureAvailable()).rejects.toThrow();
            } finally {
                await connection.destroy();
                for (const socket of sockets) {
                    socket.destroy();
                }
                silentServer.close();
            }
        },
        MAX_WAIT_MS,
    );
});
