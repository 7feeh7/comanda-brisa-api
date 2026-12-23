import { z } from 'zod';

export const NODE_ENVS = ['development', 'test', 'production'] as const;
export type NodeEnv = (typeof NODE_ENVS)[number];

export const LOG_LEVELS = [
    'fatal',
    'error',
    'warn',
    'info',
    'debug',
    'trace',
    'silent',
] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

export interface Env {
    nodeEnv: NodeEnv;
    port: number;
    corsOrigins: string[];
    logLevel: LogLevel;
}

export interface DatabaseEnv {
    host: string;
    port: number;
    user: string;
    password: string;
    database: string;
}

const DEFAULT_PORT = 3333;
const REQUIRED_ERROR = 'é obrigatória';
const PORT_ERROR = 'deve ser um número inteiro entre 1 e 65535';
const CORS_ORIGIN_ERROR =
    'deve conter origens no formato http(s)://host[:porta], separadas por vírgula';

function emptyAsMissing(value: unknown): unknown {
    return value === '' ? undefined : value;
}

function optional<T extends z.ZodType>(schema: T) {
    return z.preprocess(emptyAsMissing, schema);
}

function splitOrigins(value: string): string[] {
    return value
        .split(',')
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0);
}

function isExactOrigin(value: string): boolean {
    return URL.canParse(value) && new URL(value).origin === value;
}

const requiredTextSchema = optional(z.string({ error: REQUIRED_ERROR }));

const portSchema = z
    .string({ error: REQUIRED_ERROR })
    .regex(/^\d+$/, PORT_ERROR)
    .transform(Number)
    .pipe(z.number().min(1, PORT_ERROR).max(65535, PORT_ERROR));

const databaseEnvSchema = z.object({
    DB_HOST: requiredTextSchema,
    DB_PORT: optional(portSchema),
    DB_USER: requiredTextSchema,
    DB_PASSWORD: requiredTextSchema,
    DB_NAME: requiredTextSchema,
});

const envSchema = z.object({
    ...databaseEnvSchema.shape,
    NODE_ENV: optional(
        z
            .enum(NODE_ENVS, {
                error: `deve ser um de: ${NODE_ENVS.join(', ')}`,
            })
            .default('development'),
    ),
    PORT: optional(portSchema.default(DEFAULT_PORT)),
    CORS_ORIGIN: optional(
        z
            .string({ error: REQUIRED_ERROR })
            .transform(splitOrigins)
            .refine((origins) => origins.length > 0, REQUIRED_ERROR)
            .refine(
                (origins) => origins.every(isExactOrigin),
                CORS_ORIGIN_ERROR,
            ),
    ),
    LOG_LEVEL: optional(
        z
            .enum(LOG_LEVELS, {
                error: `deve ser um de: ${LOG_LEVELS.join(', ')}`,
            })
            .default('info'),
    ),
});

type EnvSource = Record<string, string | undefined>;

function parseEnv<T extends z.ZodType>(
    schema: T,
    source: EnvSource,
): z.infer<T> {
    const parsed = schema.safeParse(source);

    if (!parsed.success) {
        const problems = parsed.error.issues
            .map((issue) => `${issue.path.join('.')} ${issue.message}`)
            .join('; ');

        throw new Error(`Variáveis de ambiente inválidas: ${problems}`);
    }

    return parsed.data;
}

export function loadDatabaseEnv(source: EnvSource): DatabaseEnv {
    const parsed = parseEnv(databaseEnvSchema, source);

    return {
        host: parsed.DB_HOST,
        port: parsed.DB_PORT,
        user: parsed.DB_USER,
        password: parsed.DB_PASSWORD,
        database: parsed.DB_NAME,
    };
}

export function loadEnv(source: EnvSource): Env {
    const parsed = parseEnv(envSchema, source);

    return {
        nodeEnv: parsed.NODE_ENV,
        port: parsed.PORT,
        corsOrigins: parsed.CORS_ORIGIN,
        logLevel: parsed.LOG_LEVEL,
    };
}
