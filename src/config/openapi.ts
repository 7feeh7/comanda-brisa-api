import { jsonSchemaTransform } from 'fastify-type-provider-zod';

export const ACCESS_TOKEN_SCHEME = 'accessToken';

type TransformInput = Parameters<typeof jsonSchemaTransform>[0];

export function describeRouteSchema(
    input: TransformInput,
): ReturnType<typeof jsonSchemaTransform> {
    const described = jsonSchemaTransform(input);

    if (!input.route.config?.public) {
        return described;
    }

    return { ...described, schema: { ...described.schema, security: [] } };
}
