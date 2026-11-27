import { defineConfig } from "vitest/config";

export default defineConfig({
  // tsconfig の paths（"@/..."）をテストでも解決する
  resolve: { tsconfigPaths: true },
  test: {
    exclude: ["**/node_modules/**", "**/e2e/**", "**/.claude/**"],
  },
});
