import { describe, expect, it } from 'vitest';
import { loadDatabaseEnv, loadEnv } from './loadEnv';

const DATABASE_ENV = {
    DB_HOST: 'localhost',
    DB_PORT: '5433',
    DB_USER: 'comanda',
    DB_PASSWORD: 'segredo',
    DB_NAME: 'comanda_brisa',
};

describe('loadEnv', () => {
    it('aplica os padrões quando só as variáveis obrigatórias são informadas', () => {
        const env = loadEnv({
            ...DATABASE_ENV,
            CORS_ORIGIN: 'http://localhost:5173',
        });

        expect(env).toEqual({
            nodeEnv: 'development',
            port: 3333,
            corsOrigins: ['http://localhost:5173'],
            logLevel: 'info',
        });
    });

    it('usa os valores informados no lugar dos padrões', () => {
        const env = loadEnv({
            ...DATABASE_ENV,
            NODE_ENV: 'production',
            PORT: '8080',
            CORS_ORIGIN: 'https://app.exemplo.com',
            LOG_LEVEL: 'warn',
        });

        expect(env).toEqual({
            nodeEnv: 'production',
            port: 8080,
            corsOrigins: ['https://app.exemplo.com'],
            logLevel: 'warn',
        });
    });

    it('trata variável opcional vazia como ausente e aplica o padrão', () => {
        const env = loadEnv({
            ...DATABASE_ENV,
            NODE_ENV: '',
            PORT: '',
            CORS_ORIGIN: 'http://localhost:5173',
            LOG_LEVEL: '',
        });

        expect(env.nodeEnv).toBe('development');
        expect(env.port).toBe(3333);
        expect(env.logLevel).toBe('info');
    });

    it('separa várias origens de CORS por vírgula, ignorando espaços', () => {
        const env = loadEnv({
            ...DATABASE_ENV,
            CORS_ORIGIN: 'http://localhost:5173, http://localhost:4173 ,',
        });

        expect(env.corsOrigins).toEqual([
            'http://localhost:5173',
            'http://localhost:4173',
        ]);
    });

    it('recusa a configuração sem CORS_ORIGIN e diz qual variável falta', () => {
        expect(() => loadEnv(DATABASE_ENV)).toThrow(
            'Variáveis de ambiente inválidas: CORS_ORIGIN é obrigatória',
        );
    });

    it.each(['', ' , '])(
        'recusa CORS_ORIGIN sem nenhuma origem: "%s"',
        (corsOrigin) => {
            expect(() =>
                loadEnv({ ...DATABASE_ENV, CORS_ORIGIN: corsOrigin }),
            ).toThrow('CORS_ORIGIN é obrigatória');
        },
    );

    it.each(['abc', '0', '70000', '33.5', '0x50', '1e3', ' 80'])(
        'recusa PORT inválida: %s',
        (port) => {
            expect(() =>
                loadEnv({
                    ...DATABASE_ENV,
                    CORS_ORIGIN: 'http://localhost:5173',
                    PORT: port,
                }),
            ).toThrow('PORT deve ser um número inteiro entre 1 e 65535');
        },
    );

    it.each([
        '*',
        'https://app.exemplo.com,*',
        'http://localhost:5173/',
        'localhost:5173',
        'http://localhost:5173/app',
    ])('recusa CORS_ORIGIN que não é uma origem exata: %s', (corsOrigin) => {
        expect(() =>
            loadEnv({ ...DATABASE_ENV, CORS_ORIGIN: corsOrigin }),
        ).toThrow(
            'CORS_ORIGIN deve conter origens no formato http(s)://host[:porta]',
        );
    });

    it('recusa NODE_ENV e LOG_LEVEL fora da lista e relata os dois problemas', () => {
        expect(() =>
            loadEnv({
                ...DATABASE_ENV,
                CORS_ORIGIN: 'http://localhost:5173',
                NODE_ENV: 'staging',
                LOG_LEVEL: 'verbose',
            }),
        ).toThrow(
            /NODE_ENV deve ser um de: development, test, production; LOG_LEVEL deve ser um de: /,
        );
    });

    it.each(Object.keys(DATABASE_ENV))(
        'recusa a configuração sem %s, ausente ou vazia',
        (name) => {
            const source = {
                ...DATABASE_ENV,
                CORS_ORIGIN: 'http://localhost:5173',
            };

            for (const value of [undefined, '']) {
                expect(() => loadEnv({ ...source, [name]: value })).toThrow(
                    `Variáveis de ambiente inválidas: ${name} é obrigatória`,
                );
            }
        },
    );
});

describe('loadDatabaseEnv', () => {
    it('devolve a conexão só com as variáveis de banco', () => {
        expect(loadDatabaseEnv(DATABASE_ENV)).toEqual({
            host: 'localhost',
            port: 5433,
            user: 'comanda',
            password: 'segredo',
            database: 'comanda_brisa',
        });
    });

    it('recusa DB_PORT inválida', () => {
        expect(() =>
            loadDatabaseEnv({ ...DATABASE_ENV, DB_PORT: 'abc' }),
        ).toThrow('DB_PORT deve ser um número inteiro entre 1 e 65535');
    });
});
