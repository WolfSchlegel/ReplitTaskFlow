module.exports = {
  collectCoverageFrom: [
    "app/**/*.{ts,tsx}",
    "components/**/*.{ts,tsx}",
    "lib/**/*.ts",
    "!**/*.d.ts",
    "!**/node_modules/**",
    "!**/.next/**",
  ],
  coverageReporters: ["text", "text-summary", "html"],
  coverageDirectory: "coverage",
  projects: [
    {
      displayName: "backend",
      testMatch: ["<rootDir>/__tests__/api/**/*.test.ts"],
      transform: {
        "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.json" }],
      },
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/$1",
      },
      testEnvironment: "node",
    },
    {
      displayName: "frontend",
      testMatch: ["<rootDir>/__tests__/components/**/*.test.tsx"],
      transform: {
        "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.json", jsx: "react-jsx" }],
      },
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/$1",
      },
      testEnvironment: "jsdom",
    },
  ],
};
