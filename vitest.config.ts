import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // tsconfig の paths（@/）を使う
    tsconfigPaths: true,
  },
  test: {
    exclude: ["**/node_modules/**", "**/e2e/**", "**/.claude/**"],
  },
});
