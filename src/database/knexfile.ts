import path from 'node:path';
import type { Knex } from 'knex';
import { loadDatabaseEnv } from '../config/loadEnv';

const CONNECTION_TIMEOUT_MS = 3000;
const ACQUIRE_CONNECTION_TIMEOUT_MS = 5000;

const config: Knex.Config = {
    client: 'pg',
    // Sem isto, o erro de uma gravação traz os valores (inclusive o hash do PIN) na mensagem, que vai para o log.
    compileSqlOnError: false,
    connection: {
        ...loadDatabaseEnv(process.env),
        connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
    },
    pool: { min: 0, max: 10 },
    acquireConnectionTimeout: ACQUIRE_CONNECTION_TIMEOUT_MS,
    migrations: {
        directory: path.join(__dirname, 'migrations'),
        extension: 'ts',
        loadExtensions: ['.ts'],
    },
    seeds: {
        directory: path.join(__dirname, 'seeds'),
        extension: 'ts',
        loadExtensions: ['.ts'],
    },
};

export default config;
