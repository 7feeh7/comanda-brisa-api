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

const DEFAULT_PORT = 3333;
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

const envSchema = z.object({
    NODE_ENV: optional(
        z
            .enum(NODE_ENVS, {
                error: `deve ser um de: ${NODE_ENVS.join(', ')}`,
            })
            .default('development'),
    ),
    PORT: optional(
        z
            .string()
            .regex(/^\d+$/, PORT_ERROR)
            .transform(Number)
            .pipe(z.number().min(1, PORT_ERROR).max(65535, PORT_ERROR))
            .default(DEFAULT_PORT),
    ),
    CORS_ORIGIN: optional(
        z
            .string({ error: 'é obrigatória' })
            .transform(splitOrigins)
            .refine((origins) => origins.length > 0, 'é obrigatória')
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

export function loadEnv(source: Record<string, string | undefined>): Env {
    const parsed = envSchema.safeParse(source);

    if (!parsed.success) {
        const problems = parsed.error.issues
            .map((issue) => `${issue.path.join('.')} ${issue.message}`)
            .join('; ');

        throw new Error(`Variáveis de ambiente inválidas: ${problems}`);
    }

    return {
        nodeEnv: parsed.data.NODE_ENV,
        port: parsed.data.PORT,
        corsOrigins: parsed.data.CORS_ORIGIN,
        logLevel: parsed.data.LOG_LEVEL,
    };
}
