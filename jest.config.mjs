import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  dir: "./",
});

const config = {
  coverageProvider: "v8",

  testEnvironment: "jest-environment-jsdom",

  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],

  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },

  collectCoverageFrom: [
    "src/application/**/*.ts",
    "src/infrastructure/**/*.ts",
    "src/presentation/**/*.{ts,tsx}",
    "!**/*.d.ts",
  ],

  coverageReporters: ["text", "html", "lcov", "json"],
};

export default createJestConfig(config);
