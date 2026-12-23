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
    jwtSecret: string;
    jwtExpiresInSeconds: number;
    jwtRefreshExpiresInSeconds: number;
    loginMaxAttempts: number;
    loginLockMinutes: number;
}

export interface SeedEnv {
    establishmentName: string;
    ownerName: string;
    ownerPhone: string;
    ownerPin: string;
}

export interface DatabaseEnv {
    host: string;
    port: number;
    user: string;
    password: string;
    database: string;
}

const DEFAULT_PORT = 3333;
const DEFAULT_JWT_EXPIRES_IN = '15m';
const DEFAULT_JWT_REFRESH_EXPIRES_IN = '7d';
const DEFAULT_LOGIN_MAX_ATTEMPTS = 5;
const DEFAULT_LOGIN_LOCK_MINUTES = 15;
const JWT_SECRET_MIN_LENGTH = 32;
const MAX_LOGIN_SETTING = 10_000;
const SECONDS_BY_UNIT: Record<string, number> = {
    s: 1,
    m: 60,
    h: 3600,
    d: 86_400,
};
const REQUIRED_ERROR = 'é obrigatória';
const PORT_ERROR = 'deve ser um número inteiro entre 1 e 65535';
const CORS_ORIGIN_ERROR =
    'deve conter origens no formato http(s)://host[:porta], separadas por vírgula';
const JWT_SECRET_ERROR = `deve ter pelo menos ${JWT_SECRET_MIN_LENGTH} caracteres`;
const DURATION_ERROR =
    'deve ser um número maior que zero seguido de s, m, h ou d (ex.: 15m)';
const LOGIN_SETTING_ERROR = `deve ser um número inteiro entre 1 e ${MAX_LOGIN_SETTING}`;
const PHONE_ERROR = 'deve ter de 12 a 13 dígitos, com DDI';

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

function toSeconds(duration: string): number {
    return Number(duration.slice(0, -1)) * SECONDS_BY_UNIT[duration.slice(-1)];
}

const requiredTextSchema = optional(z.string({ error: REQUIRED_ERROR }));

const portSchema = z
    .string({ error: REQUIRED_ERROR })
    .regex(/^\d+$/, PORT_ERROR)
    .transform(Number)
    .pipe(z.number().min(1, PORT_ERROR).max(65535, PORT_ERROR));

const durationSchema = z
    .string()
    .regex(/^0*[1-9]\d{0,5}[smhd]$/, DURATION_ERROR)
    .transform(toSeconds);

const loginSettingSchema = z
    .string()
    .regex(/^\d+$/, LOGIN_SETTING_ERROR)
    .transform(Number)
    .pipe(
        z
            .number()
            .min(1, LOGIN_SETTING_ERROR)
            .max(MAX_LOGIN_SETTING, LOGIN_SETTING_ERROR),
    );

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
    JWT_SECRET: optional(
        z
            .string({ error: REQUIRED_ERROR })
            .min(JWT_SECRET_MIN_LENGTH, JWT_SECRET_ERROR),
    ),
    JWT_EXPIRES_IN: optional(durationSchema.prefault(DEFAULT_JWT_EXPIRES_IN)),
    JWT_REFRESH_EXPIRES_IN: optional(
        durationSchema.prefault(DEFAULT_JWT_REFRESH_EXPIRES_IN),
    ),
    LOGIN_MAX_ATTEMPTS: optional(
        loginSettingSchema.default(DEFAULT_LOGIN_MAX_ATTEMPTS),
    ),
    LOGIN_LOCK_MINUTES: optional(
        loginSettingSchema.default(DEFAULT_LOGIN_LOCK_MINUTES),
    ),
});

const seedEnvSchema = z.object({
    SEED_ESTABLISHMENT_NAME: requiredTextSchema,
    SEED_OWNER_NAME: requiredTextSchema,
    SEED_OWNER_PHONE: optional(
        z.string({ error: REQUIRED_ERROR }).regex(/^\d{12,13}$/, PHONE_ERROR),
    ),
    SEED_OWNER_PIN: requiredTextSchema,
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
        jwtSecret: parsed.JWT_SECRET,
        jwtExpiresInSeconds: parsed.JWT_EXPIRES_IN,
        jwtRefreshExpiresInSeconds: parsed.JWT_REFRESH_EXPIRES_IN,
        loginMaxAttempts: parsed.LOGIN_MAX_ATTEMPTS,
        loginLockMinutes: parsed.LOGIN_LOCK_MINUTES,
    };
}

export function loadSeedEnv(source: EnvSource): SeedEnv {
    const parsed = parseEnv(seedEnvSchema, source);

    return {
        establishmentName: parsed.SEED_ESTABLISHMENT_NAME,
        ownerName: parsed.SEED_OWNER_NAME,
        ownerPhone: parsed.SEED_OWNER_PHONE,
        ownerPin: parsed.SEED_OWNER_PIN,
    };
}
