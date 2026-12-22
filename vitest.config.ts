import { configDefaults, defineConfig } from "vitest/config";

const integration = process.env.DATABASE_URL ? [] : ["**/*.integration.test.ts"];

export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, "dist/**", ...integration],
    coverage: {
      provider: "v8",
      reporter: ["text", "cobertura"],
    },
  },
});
