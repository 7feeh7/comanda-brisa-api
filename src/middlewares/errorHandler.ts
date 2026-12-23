import type { FastifyReply, FastifyRequest } from 'fastify';
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod';
import { AppError } from '@/errors/AppError';
import { ConflictError } from '@/errors/ConflictError';
import { ForbiddenError } from '@/errors/ForbiddenError';
import { NotFoundError } from '@/errors/NotFoundError';
import { ServiceUnavailableError } from '@/errors/ServiceUnavailableError';
import { UnauthorizedError } from '@/errors/UnauthorizedError';
import { ValidationError } from '@/errors/ValidationError';
import type { ILoggerProvider } from '@/providers/ILoggerProvider';
import { describeRoute } from './requestRoute';

interface HttpErrorResponse {
    status: number;
    message: string;
}

const INTERNAL_ERROR: HttpErrorResponse = {
    status: 500,
    message: 'Erro interno do servidor',
};

const STATUS_BY_APP_ERROR: ReadonlyArray<[typeof AppError, number]> = [
    [ValidationError, 400],
    [UnauthorizedError, 401],
    [ForbiddenError, 403],
    [NotFoundError, 404],
    [ConflictError, 409],
    [ServiceUnavailableError, 503],
];

function fromAppError(error: AppError): HttpErrorResponse {
    const match = STATUS_BY_APP_ERROR.find(
        ([errorClass]) => error instanceof errorClass,
    );

    return match
        ? { status: match[1], message: error.message }
        : INTERNAL_ERROR;
}

function describeField(instancePath: string): string {
    const field = instancePath.replace(/^\//, '').replaceAll('/', '.');

    return field === '' ? 'requisição' : field;
}

function isFastifyClientError(error: unknown): error is { statusCode: number } {
    if (typeof error !== 'object' || error === null) {
        return false;
    }

    const { code, statusCode } = error as {
        code?: unknown;
        statusCode?: unknown;
    };

    return (
        typeof code === 'string' &&
        code.startsWith('FST_ERR_') &&
        typeof statusCode === 'number' &&
        statusCode >= 400 &&
        statusCode < 500
    );
}

function toHttpErrorResponse(error: unknown): HttpErrorResponse {
    if (error instanceof AppError) {
        return fromAppError(error);
    }

    if (hasZodFastifySchemaValidationErrors(error)) {
        const problems = error.validation
            .map(
                (issue) =>
                    `${describeField(issue.instancePath)}: ${issue.message}`,
            )
            .join('; ');

        return { status: 400, message: `Dados inválidos: ${problems}` };
    }

    if (isFastifyClientError(error)) {
        return { status: error.statusCode, message: 'Requisição inválida' };
    }

    return INTERNAL_ERROR;
}

export function createErrorHandler(logger: ILoggerProvider) {
    return function errorHandler(
        error: unknown,
        request: FastifyRequest,
        reply: FastifyReply,
    ): FastifyReply {
        const response = toHttpErrorResponse(error);

        if (response.status >= 500) {
            logger.error('Falha ao atender a requisição', {
                requestId: request.id,
                method: request.method,
                route: describeRoute(request),
                err: error,
            });
        }

        return reply
            .status(response.status)
            .send({ message: response.message });
    };
}
