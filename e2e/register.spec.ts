import { expect, type Page, test } from "@playwright/test";
import { loginWithOtp, randomDisplayId, randomEmail } from "./helpers";

async function createFreshSignedUpUser(page: Page) {
  await loginWithOtp(page, randomEmail());
  await page.waitForURL(/\/register/);
}

/**
 * プロフィール未登録ユーザーのstorageStateを使い、毎回サインアップせず /register に直接アクセスする。
 * いずれもフォームのバリデーション確認のみでプロフィール情報は保存しないため、
 * seed ユーザーを使い回しても汚染されない。
 */
test.describe("ユーザー情報登録 - バリデーション", () => {
  test.use({ storageState: "e2e/.auth/unregistered.json" });

  test.beforeEach(async ({ page }) => {
    await page.goto("/register");
  });

  test("ユーザーIDを入力せずに送信するとバリデーションエラー", async ({ page }) => {
    await page.getByRole("textbox", { name: "名前" }).fill("テスト");
    await page.getByRole("button", { name: "決定", exact: true }).click();
    await expect(page.getByText("ユーザーIDを入力してください")).toBeVisible();
  });

  test("名前を入力せずに送信するとバリデーションエラー", async ({ page }) => {
    await page.getByRole("textbox", { name: "ユーザーID" }).fill(randomDisplayId());
    await page.getByRole("button", { name: "決定", exact: true }).click();
    await expect(page.getByText("名前を入力してください")).toBeVisible();
  });

  test("ユーザーIDが短いとバリデーションエラー", async ({ page }) => {
    await page.getByRole("textbox", { name: "ユーザーID" }).fill("abc");
    await page.getByRole("textbox", { name: "名前" }).fill("テスト");
    await page.getByRole("button", { name: "決定", exact: true }).click();
    await expect(page.getByText("ユーザーIDは4文字以上で入力してください")).toBeVisible();
  });

  test("ユーザーIDが長すぎるとバリデーションエラー", async ({ page }) => {
    await page.getByRole("textbox", { name: "ユーザーID" }).fill("a".repeat(13));
    await page.getByRole("textbox", { name: "名前" }).fill("テスト");
    await page.getByRole("button", { name: "決定", exact: true }).click();
    await expect(page.getByText("ユーザーIDは12文字以内で入力してください")).toBeVisible();
  });

  test("ユーザーIDに半角英数字以外を含むとバリデーションエラー", async ({ page }) => {
    await page.getByRole("textbox", { name: "ユーザーID" }).fill("ユーザー");
    await page.getByRole("textbox", { name: "名前" }).fill("テスト");
    await page.getByRole("button", { name: "決定", exact: true }).click();
    await expect(page.getByText("ユーザーIDは半角英数字のみで入力してください")).toBeVisible();
  });

  test("すでに使われているユーザーIDを指定するとエラー", async ({ page }) => {
    await page.getByRole("textbox", { name: "ユーザーID" }).fill("testuser");
    await page.getByRole("textbox", { name: "名前" }).fill("別ユーザー");
    await page.getByRole("button", { name: "決定", exact: true }).click();
    await expect(page.getByText("このIDは既に使用されています")).toBeVisible();
  });

  test("既に使われているIDのエラーは、欄を離れても残り、書き換えると消える", async ({ page }) => {
    const displayId = page.getByRole("textbox", { name: "ユーザーID" });
    const error = page.getByText("このIDは既に使用されています");

    await displayId.pressSequentially("testuser");
    await page.getByRole("textbox", { name: "名前" }).fill("別ユーザー");
    await page.getByRole("button", { name: "決定", exact: true }).click();
    await expect(error).toBeVisible();

    await displayId.focus();
    await displayId.press("Tab");
    await expect(error).toBeVisible();

    await displayId.fill("testuser2");
    await expect(error).not.toBeVisible();
  });

  test("不正な値のまま欄を離れてもエラーが残り、直すと消える", async ({ page }) => {
    const displayId = page.getByRole("textbox", { name: "ユーザーID" });
    const error = page.getByText("ユーザーIDは4文字以上で入力してください");

    await page.getByRole("button", { name: "決定", exact: true }).click();
    await displayId.pressSequentially("ab");
    await expect(error).toBeVisible();
    await displayId.press("Tab");
    await expect(displayId).not.toBeFocused();
    await expect(error).toBeVisible();

    await displayId.fill("abcd");
    await expect(error).not.toBeVisible();
  });

  test("名前が長すぎるとバリデーションエラー", async ({ page }) => {
    await page.getByRole("textbox", { name: "ユーザーID" }).fill(randomDisplayId());
    await page.getByRole("textbox", { name: "名前" }).fill("あ".repeat(13));
    await page.getByRole("button", { name: "決定", exact: true }).click();
    await expect(page.getByText("名前は12文字以内で入力してください")).toBeVisible();
  });
});

/**
 * プロフィール登録/ログアウトはユーザー状態を変化させるため、
 * テスト毎に新規サインアップしたユーザーを使う。
 */
test.describe("ユーザー情報登録 - 副作用を伴うフロー", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("正しい情報で登録すると /matches に遷移する", async ({ page }) => {
    await createFreshSignedUpUser(page);

    await page.getByRole("textbox", { name: "ユーザーID" }).fill(randomDisplayId());
    await page.getByRole("textbox", { name: "名前" }).fill("新規ユーザー");
    await page.getByRole("button", { name: "決定", exact: true }).click();

    await expect(page).toHaveURL("/matches");
  });

  test("登録ページからログアウトするとログインページへ", async ({ page }) => {
    await createFreshSignedUpUser(page);

    await page.getByRole("button", { name: "ログアウト" }).click();

    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("登録済みユーザーの /register アクセス", () => {
  test("登録済みユーザーが/registerに直接アクセスすると/matchesにリダイレクト", async ({
    page,
  }) => {
    await page.goto("/register");
    await expect(page).toHaveURL("/matches");
  });
});

test.describe("未登録ユーザーのアプリ画面アクセス", () => {
  test.use({ storageState: "e2e/.auth/unregistered.json" });

  for (const path of ["/matches", "/friends", "/profile", "/friends/add"]) {
    test(`未登録ユーザーが${path}に直接アクセスすると/registerにリダイレクト`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL("/register");
    });
  }
});
