import type { EmployeeRole } from '@/entities/Employee';
import { ValidationError } from '@/errors/ValidationError';

const PIN_FORMAT = /^\d{4,6}$/;
const OWNER_PIN_LENGTH = 6;

function hasConstantStep(pin: string, step: number): boolean {
    const digits = [...pin].map(Number);

    return digits.every(
        (digit, index) => index === 0 || digit - digits[index - 1] === step,
    );
}

export function validatePin(pin: string, role: EmployeeRole): void {
    if (!PIN_FORMAT.test(pin)) {
        throw new ValidationError('O PIN deve ter de 4 a 6 dígitos');
    }

    if (role === 'OWNER' && pin.length !== OWNER_PIN_LENGTH) {
        throw new ValidationError('O PIN do dono deve ter 6 dígitos');
    }

    if (hasConstantStep(pin, 0)) {
        throw new ValidationError('O PIN não pode ter todos os dígitos iguais');
    }

    if (hasConstantStep(pin, 1) || hasConstantStep(pin, -1)) {
        throw new ValidationError('O PIN não pode ser uma sequência');
    }
}
