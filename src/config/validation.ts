import type { FastifyInstance } from 'fastify';
import {
    serializerCompiler,
    validatorCompiler,
} from 'fastify-type-provider-zod';
import { z } from 'zod';

export function configureValidation(app: FastifyInstance): void {
    z.config(z.locales.ptBR());
    app.setValidatorCompiler(validatorCompiler);
    app.setSerializerCompiler(serializerCompiler);
}
