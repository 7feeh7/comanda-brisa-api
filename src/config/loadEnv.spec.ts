import { describe, expect, it } from 'vitest';
import { loadDatabaseEnv, loadEnv, loadSeedEnv } from './loadEnv';

const DATABASE_ENV = {
    DB_HOST: 'localhost',
    DB_PORT: '5433',
    DB_USER: 'comanda',
    DB_PASSWORD: 'segredo',
    DB_NAME: 'comanda_brisa',
};

const JWT_SECRET = 'segredo-de-teste-com-32-caracteres';

const APP_ENV = { ...DATABASE_ENV, JWT_SECRET };

const SEED_ENV = {
    SEED_ESTABLISHMENT_NAME: 'Barraca da Brisa',
    SEED_OWNER_NAME: 'Dona Brisa',
    SEED_OWNER_PHONE: '5511999990000',
    SEED_OWNER_PIN: '274913',
};

describe('loadEnv', () => {
    it('aplica os padrões quando só as variáveis obrigatórias são informadas', () => {
        const env = loadEnv({
            ...APP_ENV,
            CORS_ORIGIN: 'http://localhost:5173',
        });

        expect(env).toEqual({
            nodeEnv: 'development',
            port: 3333,
            corsOrigins: ['http://localhost:5173'],
            logLevel: 'info',
            jwtSecret: JWT_SECRET,
            jwtExpiresInSeconds: 900,
            jwtRefreshExpiresInSeconds: 604_800,
            loginMaxAttempts: 5,
            loginLockMinutes: 15,
        });
    });

    it('usa os valores informados no lugar dos padrões', () => {
        const env = loadEnv({
            ...APP_ENV,
            NODE_ENV: 'production',
            PORT: '8080',
            CORS_ORIGIN: 'https://app.exemplo.com',
            LOG_LEVEL: 'warn',
            JWT_EXPIRES_IN: '30s',
            JWT_REFRESH_EXPIRES_IN: '12h',
            LOGIN_MAX_ATTEMPTS: '3',
            LOGIN_LOCK_MINUTES: '60',
        });

        expect(env).toEqual({
            nodeEnv: 'production',
            port: 8080,
            corsOrigins: ['https://app.exemplo.com'],
            logLevel: 'warn',
            jwtSecret: JWT_SECRET,
            jwtExpiresInSeconds: 30,
            jwtRefreshExpiresInSeconds: 43_200,
            loginMaxAttempts: 3,
            loginLockMinutes: 60,
        });
    });

    it('trata variável opcional vazia como ausente e aplica o padrão', () => {
        const env = loadEnv({
            ...APP_ENV,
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
            ...APP_ENV,
            CORS_ORIGIN: 'http://localhost:5173, http://localhost:4173 ,',
        });

        expect(env.corsOrigins).toEqual([
            'http://localhost:5173',
            'http://localhost:4173',
        ]);
    });

    it('recusa a configuração sem CORS_ORIGIN e diz qual variável falta', () => {
        expect(() => loadEnv(APP_ENV)).toThrow(
            'Variáveis de ambiente inválidas: CORS_ORIGIN é obrigatória',
        );
    });

    it.each(['', ' , '])(
        'recusa CORS_ORIGIN sem nenhuma origem: "%s"',
        (corsOrigin) => {
            expect(() =>
                loadEnv({ ...APP_ENV, CORS_ORIGIN: corsOrigin }),
            ).toThrow('CORS_ORIGIN é obrigatória');
        },
    );

    it.each(['abc', '0', '70000', '33.5', '0x50', '1e3', ' 80'])(
        'recusa PORT inválida: %s',
        (port) => {
            expect(() =>
                loadEnv({
                    ...APP_ENV,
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
        expect(() => loadEnv({ ...APP_ENV, CORS_ORIGIN: corsOrigin })).toThrow(
            'CORS_ORIGIN deve conter origens no formato http(s)://host[:porta]',
        );
    });

    it('recusa NODE_ENV e LOG_LEVEL fora da lista e relata os dois problemas', () => {
        expect(() =>
            loadEnv({
                ...APP_ENV,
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
                ...APP_ENV,
                CORS_ORIGIN: 'http://localhost:5173',
            };

            for (const value of [undefined, '']) {
                expect(() => loadEnv({ ...source, [name]: value })).toThrow(
                    `Variáveis de ambiente inválidas: ${name} é obrigatória`,
                );
            }
        },
    );

    it.each([
        ['JWT_SECRET', '', 'JWT_SECRET é obrigatória'],
        ['JWT_SECRET', 'curto', 'JWT_SECRET deve ter pelo menos 32 caracteres'],
        ['JWT_EXPIRES_IN', '15', 'JWT_EXPIRES_IN deve ser um número maior'],
        ['JWT_EXPIRES_IN', '0m', 'JWT_EXPIRES_IN deve ser um número maior'],
        [
            'JWT_REFRESH_EXPIRES_IN',
            'sempre',
            'JWT_REFRESH_EXPIRES_IN deve ser um número maior',
        ],
        [
            'LOGIN_MAX_ATTEMPTS',
            '0',
            'LOGIN_MAX_ATTEMPTS deve ser um número inteiro entre 1 e 10000',
        ],
        [
            'LOGIN_LOCK_MINUTES',
            '1.5',
            'LOGIN_LOCK_MINUTES deve ser um número inteiro entre 1 e 10000',
        ],
    ])('recusa %s com o valor "%s"', (name, value, message) => {
        expect(() =>
            loadEnv({
                ...APP_ENV,
                CORS_ORIGIN: 'http://localhost:5173',
                [name]: value,
            }),
        ).toThrow(message);
    });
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

describe('loadSeedEnv', () => {
    it('devolve os dados do dono e do estabelecimento', () => {
        expect(loadSeedEnv(SEED_ENV)).toEqual({
            establishmentName: 'Barraca da Brisa',
            ownerName: 'Dona Brisa',
            ownerPhone: '5511999990000',
            ownerPin: '274913',
        });
    });

    it('recusa telefone sem DDI e PIN ausente', () => {
        expect(() =>
            loadSeedEnv({
                ...SEED_ENV,
                SEED_OWNER_PHONE: '11999990000',
                SEED_OWNER_PIN: '',
            }),
        ).toThrow(
            'SEED_OWNER_PHONE deve ter de 12 a 13 dígitos, com DDI; SEED_OWNER_PIN é obrigatória',
        );
    });
});
