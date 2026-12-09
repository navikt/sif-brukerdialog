import { defineConfig, type UserConfig } from '@hey-api/openapi-ts';

import { createIsoDateResolvers, createSchemaNameResolver, shortenDiscriminatorMapping } from '@sif/codegen';

interface ConfigOptions {
    /** API docs path segment, e.g. 'ettersendelse' or '' for root */
    apiDocsPath: string;
    /** Output path relative to package root, e.g. './src/generated/ettersendelse' */
    outputPath: string;
    /** Begrens til operasjoner som matcher (hey-api filter, f.eks. 'GET /foo' eller '/^GET \\/foo/') */
    includeOperations?: string[];
}

export const createOpenApiConfig = (options: ConfigOptions): UserConfig => {
    const specFile = options.apiDocsPath ? `${options.apiDocsPath}.json` : 'default.json';
    const isoDateResolvers = createIsoDateResolvers();

    return {
        input: `./specs/${specFile}`,
        parser: {
            ...(options.includeOperations && {
                filters: { operations: { include: options.includeOperations } },
            }),
            patch: {
                schemas: shortenDiscriminatorMapping,
            },
            transforms: {
                schemaName: createSchemaNameResolver(`./specs/${specFile}`),
            },
        },
        output: {
            postProcess: ['prettier'],
            path: options.outputPath,
        },
        plugins: [
            {
                name: '@hey-api/typescript',
                enums: 'typescript',
                '~resolvers': isoDateResolvers.typescript,
            },
            {
                name: '@hey-api/sdk',
                operations: { strategy: 'byTags' },
                validator: true,
            },
            {
                name: '@hey-api/client-axios',
                throwOnError: true,
                baseUrl: '',
                exportFromIndex: true,
            },
            { name: 'zod', exportFromIndex: true, '~resolvers': isoDateResolvers.zod },
        ],
    };
};

export const createConfig = (options: ConfigOptions) => defineConfig(createOpenApiConfig(options));
