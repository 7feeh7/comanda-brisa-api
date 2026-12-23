import { ConflictError } from '@/errors/ConflictError';

const UNIQUE_VIOLATION = '23505';

function isUniqueViolation(error: unknown): boolean {
    return (
        error instanceof Error &&
        (error as { code?: unknown }).code === UNIQUE_VIOLATION
    );
}

export async function rejectDuplicate(
    operation: PromiseLike<unknown>,
    message: string,
): Promise<void> {
    try {
        await operation;
    } catch (error) {
        if (isUniqueViolation(error)) {
            throw new ConflictError(message, { cause: error });
        }

        throw error;
    }
}
