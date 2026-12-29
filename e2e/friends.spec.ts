import { expect, test } from "@playwright/test";
import { TEST_USERS } from "./helpers";

test.describe("フレンド管理", () => {
  test("フレンド検索ページが開ける", async ({ page }) => {
    await page.goto("/friends");
    await expect(page.getByRole("tab", { name: "フレンド" })).toBeVisible();

    const addLink = page.locator('a[href="/friends/add"]').first();
    await addLink.click();
    await expect(page).toHaveURL(/\/friends\/add/);
    await expect(page.getByRole("heading", { name: "フレンド追加" })).toBeVisible();
  });

  test("一覧を名前で絞り込める", async ({ page }) => {
    await page.goto("/friends");
    await expect(page.getByText(TEST_USERS.alice.name)).toBeVisible();
    await expect(page.getByText(TEST_USERS.bob.name)).toBeVisible();

    await page.getByRole("searchbox", { name: /検索|ユーザーID/ }).fill(TEST_USERS.alice.name);

    await expect(page.getByText(TEST_USERS.alice.name)).toBeVisible();
    await expect(page.getByText(TEST_USERS.bob.name)).not.toBeVisible();
  });

  test("ユーザーIDと名前で検索でき、いなければ見つからないと表示される", async ({ page }) => {
    await page.goto("/friends/add");
    const searchbox = page.getByRole("searchbox", { name: /検索|ユーザーID/ });

    // seedでaliceはフレンドとして登録されている
    await searchbox.fill(TEST_USERS.alice.displayId);
    await expect(page.getByText(TEST_USERS.alice.name)).toBeVisible();
    await expect(page.getByText(`@${TEST_USERS.alice.displayId}`)).toBeVisible();
    await expect(page.getByText("追加済み")).toBeVisible();

    await searchbox.fill(TEST_USERS.bob.name);
    await expect(page.getByText(TEST_USERS.bob.name)).toBeVisible();

    await searchbox.fill("xxxxxxxxxxxxxxxxxxxx");
    await expect(page.getByText("見つかりませんでした")).toBeVisible();
  });

  // 他のテストが選ぶフレンドを減らさないように、専用のユーザーを追加してから削除する
  test("検索結果からフレンドに追加し、一覧から削除できる", async ({ page }) => {
    const { ellen } = TEST_USERS;
    await page.goto("/friends/add");
    await page.getByRole("searchbox", { name: /検索|ユーザーID/ }).fill(ellen.displayId);
    await expect(page.getByText(ellen.name)).toBeVisible();
    await page.getByRole("button", { name: "追加", exact: true }).click();
    await expect(page.getByText("追加済み")).toBeVisible();

    await page.goto("/friends");
    const row = page.getByRole("listitem").filter({ hasText: ellen.name });
    await row.getByRole("button", { name: "フレンドメニュー" }).click();
    await page.getByRole("menuitem", { name: "削除" }).click();
    await expect(page.getByText(ellen.name)).not.toBeVisible();
  });
});
