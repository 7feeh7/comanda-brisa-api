const DECIMAL_TEXT = /^(\d+)(?:\.(\d{1,2}))?$/;

export function databaseTextToCents(text: string): number {
    const match = DECIMAL_TEXT.exec(text);

    if (!match) {
        throw new Error(`Valor monetário inválido no banco: ${text}`);
    }

    const [, units, decimals = ''] = match;

    return Number(units) * 100 + Number(decimals.padEnd(2, '0'));
}

export function centsToDatabaseText(cents: number): string {
    const units = Math.floor(cents / 100);
    const decimals = String(cents % 100).padStart(2, '0');

    return `${units}.${decimals}`;
}

export function amountToCents(amount: number): number {
    return Math.round(amount * 100);
}

export function centsToAmount(cents: number): number {
    return cents / 100;
}

export function multiplyCents(cents: number, quantity: number): number {
    return cents * quantity;
}
