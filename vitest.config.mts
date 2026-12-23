import path from 'node:path';
import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: {
        alias: { '@': path.resolve(import.meta.dirname, 'src') },
    },
    test: {
        globals: false,
        include: ['src/**/*.spec.ts'],
        exclude: [...configDefaults.exclude, 'src/**/*.integration.spec.ts'],
    },
});
