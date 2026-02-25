module.exports = {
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
