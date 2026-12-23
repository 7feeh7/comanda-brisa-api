import { z } from 'zod';

const MAX_MONEY_AMOUNT = 99_999_999.99;

function hasAtMostTwoDecimals(value: number): boolean {
    return Number(value.toFixed(2)) === value;
}

function splitList(value: unknown): unknown {
    const values = Array.isArray(value) ? value : [value];

    return values.flatMap((entry) =>
        typeof entry === 'string'
            ? entry.split(',').map((item) => item.trim())
            : [entry],
    );
}

export function textSchema(maxLength: number, minLength = 1) {
    return z
        .string()
        .trim()
        .min(minLength)
        .max(maxLength)
        .refine((value) => !value.includes('\0'), 'caractere inválido');
}

export function decimalSchema(max: number = MAX_MONEY_AMOUNT) {
    return z
        .number()
        .max(max)
        .refine(hasAtMostTwoDecimals, 'deve ter no máximo duas casas decimais');
}

export function listQuerySchema<T extends z.ZodType>(itemSchema: T) {
    return z.preprocess(splitList, z.array(itemSchema).min(1)).optional();
}

export const moneySchema = decimalSchema().positive();

export const booleanQuerySchema = z
    .enum(['true', 'false'])
    .transform((value) => value === 'true');

export const phoneSchema = z
    .string()
    .regex(/^\d{12,13}$/, 'deve ter de 12 a 13 dígitos, com DDI');

export const pinSchema = z
    .string()
    .regex(/^\d{4,6}$/, 'deve ter de 4 a 6 dígitos');

// Em minúsculas, como o banco devolve, para que comparações de id em memória funcionem.
export const uuidSchema = z.uuid().toLowerCase();

export const idParamsSchema = z.object({ id: uuidSchema });

export const activeBodySchema = z.object({ active: z.boolean() });

export const employeeReferenceSchema = z.object({
    id: z.string(),
    name: z.string(),
});

export const tableReferenceSchema = z.object({
    id: z.string(),
    identifier: z.string(),
});
