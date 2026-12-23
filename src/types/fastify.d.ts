import 'fastify';
import type { EmployeeRole } from '@/entities/Employee';
import type { IAccessTokenPayload } from '@/providers/ITokenProvider';

declare module 'fastify' {
    interface FastifyContextConfig {
        public?: boolean;
        roles?: readonly EmployeeRole[];
    }

    interface FastifyRequest {
        /** Preenchido por `ensureAuthenticated`; não existe em rota pública. */
        auth: IAccessTokenPayload;
    }
}
