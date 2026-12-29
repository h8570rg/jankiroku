import nextEnv from "@next/env";
import { defineConfig, devices } from "@playwright/test";

nextEnv.loadEnvConfig(process.cwd());

export default defineConfig({
  globalSetup: "./e2e/global-setup.ts",
  testDir: "./e2e",
  // seed の成績表やユーザーは全テストで共有する。同じファイルのテストは同じ成績表に書き込むため、
  // ファイル単位で並列に実行する。別のファイルが書き込む成績表やフレンドは共有しないこと。
  fullyParallel: false,
  // CI は 4 コアで、開発サーバーと DB も同じマシンで動くため控えめにする
  workers: process.env.CI ? 2 : 4,
  // test.only の消し忘れで、残りのテストを飛ばしたまま成功するのを防ぐ
  forbidOnly: !!process.env.CI,
  // CI は手元より遅く、まれに時間切れで落ちるため 1 回だけ再試行する
  retries: process.env.CI ? 1 : 0,
  // 固まったときに、ジョブの制限時間で打ち切られる前に終わらせてレポートを残す
  globalTimeout: process.env.CI ? 15 * 60 * 1000 : 0,
  reporter: process.env.CI
    ? [["list"], ["html", { outputFolder: "e2e/playwright-report" }]]
    : [["html", { outputFolder: "e2e/playwright-report" }]],
  outputDir: "e2e/test-results",

  use: {
    ...devices["Pixel 7"],
    baseURL: `http://localhost:${process.env.E2E_PORT}`,
    trace: "on-first-retry",
    // ドロワーなどのアニメーション中はクリックが待たされるため、止めて実行する
    contextOptions: { reducedMotion: "reduce" },
  },

  projects: [
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: "chromium",
      // logout系はセッションを破壊するため cleanup プロジェクトで最後に実行する
      testIgnore: /logout\.spec\.ts/,
      use: {
        storageState: "e2e/.auth/user.json",
      },
      dependencies: ["setup"],
    },
    {
      name: "cleanup",
      testMatch: /logout\.spec\.ts/,
      use: {
        storageState: "e2e/.auth/user.json",
      },
      dependencies: ["chromium"],
    },
  ],

  webServer: {
    command: "pnpm exec next dev",
    wait: { stdout: /Local:\s+http:\/\/localhost:(?<e2e_port>\d+)/ },
  },
});
