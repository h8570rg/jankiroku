import { expect, type Page, test } from "@playwright/test";
import { TEST_USERS } from "./helpers";

/** 1x1 の透明 PNG */
const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

async function uploadAvatar(page: Page) {
  const avatarPath = page.locator('input[name="avatarPath"]');
  const before = await avatarPath.inputValue();
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: "avatar.png", mimeType: "image/png", buffer: PNG_1PX });
  await expect(avatarPath).not.toHaveValue(before);
  await expect(page.getByRole("button", { name: "保存", exact: true })).toBeEnabled();
  return avatarPath.inputValue();
}

test.describe("プロフィール編集", () => {
  test("プロフィール情報が表示されている", async ({ page }) => {
    await page.goto("/profile");
    await expect(page).toHaveURL("/profile");

    await expect(page.getByRole("textbox", { name: "ユーザーID" })).toHaveValue(
      TEST_USERS.me.displayId,
    );
    await expect(page.getByRole("textbox", { name: "名前" })).toHaveValue(TEST_USERS.me.name);
  });

  test("ユーザーIDは変更できない（readonly）", async ({ page }) => {
    await page.goto("/profile");

    const displayIdInput = page.getByRole("textbox", { name: "ユーザーID" });
    await expect(displayIdInput).toBeDisabled();
    await expect(page.getByText("ユーザーIDは変更できません")).toBeVisible();
  });

  test("名前を空にするとバリデーションエラー", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "名前" }).fill("");
    await page.getByRole("button", { name: "保存", exact: true }).click();

    await expect(page.getByText("名前を入力してください")).toBeVisible();
  });

  test("名前が長すぎるとバリデーションエラー", async ({ page }) => {
    await page.goto("/profile");

    await page.getByRole("textbox", { name: "名前" }).fill("あ".repeat(13));
    await page.getByRole("button", { name: "保存", exact: true }).click();

    await expect(page.getByText("名前は12文字以内で入力してください")).toBeVisible();
  });

  test("名前を変更して保存するとトーストが表示される", async ({ page }) => {
    await page.goto("/profile");

    const originalName = TEST_USERS.me.name;
    const newName = "テストユーザー改";

    await page.getByRole("textbox", { name: "名前" }).fill(newName);
    await page.getByRole("button", { name: "保存", exact: true }).click();

    await expect(page.getByText("プロフィールを更新しました")).toBeVisible();

    // ページを再読み込みして Conform の状態をリセットしてから元の名前に戻す
    await page.goto("/profile");
    await page.getByRole("textbox", { name: "名前" }).fill(originalName);
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByText("プロフィールを更新しました")).toBeVisible();
  });

  test("画像を選ぶと新しいパスにアップロードされ、保存すると古い画像が消える", async ({
    page,
    request,
  }) => {
    await page.goto("/profile");
    const avatarImage = page.getByRole("img", { name: "プロフィール画像" });

    // 1 回目: 本人のフォルダの新しいパスにアップロードされる
    const firstPath = await uploadAvatar(page);
    expect(firstPath).toMatch(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.png$/);
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByText("プロフィールを更新しました")).toBeVisible();

    await page.goto("/profile");
    await expect(avatarImage).toHaveAttribute("src", new RegExp(`/avatars/${firstPath}$`));
    const firstUrl = await avatarImage.getAttribute("src");
    if (!firstUrl) throw new Error("avatar src is missing");
    expect((await request.get(firstUrl)).ok()).toBe(true);

    // 2 回目: 別のパスになり、選んだだけでは保存済みの画像は消えない
    const secondPath = await uploadAvatar(page);
    expect(secondPath).not.toBe(firstPath);
    expect((await request.get(firstUrl)).ok()).toBe(true);

    // 保存すると古い画像は消える
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByText("プロフィールを更新しました")).toBeVisible();
    await expect.poll(async () => (await request.get(firstUrl)).ok()).toBe(false);

    await page.goto("/profile");
    await expect(avatarImage).toHaveAttribute("src", new RegExp(`/avatars/${secondPath}$`));
  });

  test("他人のフォルダのパスは保存できない", async ({ page }) => {
    await page.goto("/profile");

    // hidden 項目を書き換えて送っても schema で弾かれる。
    // hydration 前に書き換えると React に戻されるため、表示されるまで繰り返す
    await expect(async () => {
      await page.locator('input[name="avatarPath"]').evaluate((input: HTMLInputElement) => {
        input.value = "55555555-5555-5555-5555-555555555555/avatar.png";
      });
      await page.getByRole("button", { name: "保存", exact: true }).click();
      await expect(page.getByText("画像をアップロードし直してください")).toBeVisible({
        timeout: 1000,
      });
    }).toPass();
    await expect(page.getByText("プロフィールを更新しました")).not.toBeVisible();
  });
});
