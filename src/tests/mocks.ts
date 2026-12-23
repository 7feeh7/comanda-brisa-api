import { type Mock, vi } from 'vitest';
import type { Employee } from '@/entities/Employee';
import type { IHashProvider } from '@/providers/IHashProvider';
import type { ITransactionProvider } from '@/providers/ITransactionProvider';
import { makeEmployee } from './factories';

type MockOf<T> = {
    [K in keyof T]: T[K] extends (...args: infer A) => infer R
        ? Mock<(...args: A) => R>
        : T[K];
};

/** Cria sob demanda um `vi.fn()` para cada método usado da interface. */
export function mockOf<T extends object>(): MockOf<T> {
    const methods = new Map<string | symbol, Mock>();

    return new Proxy({} as MockOf<T>, {
        get(_target, name) {
            const method = methods.get(name) ?? vi.fn();
            methods.set(name, method);

            return method;
        },
    });
}

export function makeTransactionProvider(): ITransactionProvider {
    return { runInTransaction: (work) => work() };
}

export function makeHashProvider(): IHashProvider {
    return {
        placeholderHash: 'hash-fixo',
        hash: vi.fn(async (plainText: string) => `hash:${plainText}`),
        compare: vi.fn(
            async (plainText: string, hash: string) =>
                hash === `hash:${plainText}`,
        ),
    };
}

/** Responde o dono que faz a chamada para o id `dono-1` e `employee` para qualquer outro. */
export function findEmployeeOrOwner(employee: Employee | null) {
    return async (id: string): Promise<Employee | null> =>
        id === 'dono-1' ? makeEmployee({ role: 'OWNER' }, id) : employee;
}
