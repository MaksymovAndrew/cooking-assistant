const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: __dirname });

/** @type {import("jest").Config} */
const config = {
    testEnvironment: "<rootDir>/src/test/jsdomEnvironment.cjs",
    roots: ["<rootDir>/src"],
    testMatch: ["**/__tests__/**/*.test.ts", "**/__tests__/**/*.test.tsx"],
    setupFiles: ["<rootDir>/src/test/jest.polyfills.ts"],
    setupFilesAfterEnv: ["<rootDir>/src/test/jest.setup.ts"],
    clearMocks: true,
    restoreMocks: true,
    moduleNameMapper: {
        // env and logger mocks must win for both relative and bare `config/*` imports
        "^(.*/)?config/env$": "<rootDir>/src/test/envMock.ts",
        "^(.*/)?config/logger$": "<rootDir>/src/test/loggerMock.ts",
        "^next/navigation$": "<rootDir>/src/test/nextNavigationMock.ts",
        "^next/link$": "<rootDir>/src/test/nextLinkMock.tsx",
        "^next/headers$": "<rootDir>/src/test/nextHeadersMock.ts",
        // keep in sync with tsconfig.app.json "paths"
        "^api/(.*)$": "<rootDir>/src/api/$1",
        "^app/(.*)$": "<rootDir>/src/app/$1",
        "^assets/(.*)$": "<rootDir>/src/assets/$1",
        "^components/(.*)$": "<rootDir>/src/components/$1",
        "^config/(.*)$": "<rootDir>/src/config/$1",
        "^constants/(.*)$": "<rootDir>/src/constants/$1",
        "^hooks/(.*)$": "<rootDir>/src/hooks/$1",
        "^i18n/(.*)$": "<rootDir>/src/i18n/$1",
        "^redux/(.*)$": "<rootDir>/src/redux/$1",
        "^styles/(.*)$": "<rootDir>/src/styles/$1",
        "^test/(.*)$": "<rootDir>/src/test/$1",
        "^types/(.*)$": "<rootDir>/src/types/$1",
        "^utils/(.*)$": "<rootDir>/src/utils/$1",
    },
    collectCoverageFrom: [
        "src/**/*.{ts,tsx}",
        "!src/**/__tests__/**",
        "!src/test/**",
        // route wiring only; page.tsx files hold the pages and stay measured
        "!src/app/**/layout.tsx",
        "!src/app/loading.tsx",
        "!src/app/error.tsx",
        "!src/app/providers.tsx",
        "!src/app/themeInit.ts",
        // wiring and typed re-exports, no logic
        "!src/redux/store.ts",
        "!src/redux/hooks.ts",
        "!src/env.d.ts",
        // type-only modules, no runtime code
        "!src/types/**",
        "!src/redux/slices/uiSlice.modals.*.ts",
        "!src/components/icons/*.types.ts",
        "!src/utils/filters/filterDef.ts",
        "!src/utils/filters/clientFilterDef.ts",
        // replaced by mocks in moduleNameMapper, never executed
        "!src/config/env.ts",
        "!src/config/logger.ts",
        // jsdom locks window.location; the redirect itself is covered in client.test.ts
        "!src/api/redirect.ts",
        // barrels, no logic
        "!src/**/index.ts",
    ],
    coverageProvider: "v8",
    coverageThreshold: {
        global: {
            branches: 80,
            functions: 80,
            lines: 80,
            statements: 80,
        },
    },
};

module.exports = async () => ({
    ...(await createJestConfig(config)()),
    // next/jest only appends to its own patterns, and those skip axios, which ships as ESM
    transformIgnorePatterns: ["/node_modules/(?!(axios)/)"],
});
