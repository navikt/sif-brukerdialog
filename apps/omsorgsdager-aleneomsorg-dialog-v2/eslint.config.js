import commonConfig from '@sif/eslint-config';

export default [
    ...commonConfig,
    {
        rules: {
            curly: ['error', 'all'],
        },
        languageOptions: {
            parserOptions: {
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },
];
