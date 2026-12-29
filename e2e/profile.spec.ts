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
  // hydration の前に選んだファイルは無視されるため、ボタンがファイル選択を開くまで待つ
  await expect(async () => {
    const [fileChooser] = await Promise.all([
      page.waitForEvent("filechooser", { timeout: 1000 }),
      page.getByRole("button", { name: "プロフィール画像を変更" }).click(),
    ]);
    await fileChooser.setFiles({ name: "avatar.png", mimeType: "image/png", buffer: PNG_1PX });
  }).toPass();
  await expect(avatarPath).not.toHaveValue(before);
  await expect(page.getByRole("button", { name: "保存", exact: true })).toBeEnabled();
  return avatarPath.inputValue();
}

test.describe("プロフィール編集", () => {
  test("プロフィール情報が表示され、ユーザーIDは変更できない", async ({ page }) => {
    await page.goto("/profile");
    await expect(page).toHaveURL("/profile");

    const displayId = page.getByRole("textbox", { name: "ユーザーID" });
    await expect(displayId).toHaveValue(TEST_USERS.me.displayId);
    await expect(displayId).toBeDisabled();
    await expect(page.getByText("ユーザーIDは変更できません")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "名前" })).toHaveValue(TEST_USERS.me.name);
  });

  test("名前が長すぎるまま欄を離れてもエラーが残り、直すと消える", async ({ page }) => {
    await page.goto("/profile");
    const name = page.getByRole("textbox", { name: "名前" });
    const error = page.getByText("名前は12文字以内で入力してください");

    await name.fill("あ".repeat(13));
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await name.pressSequentially("い");
    await name.press("Tab");
    await expect(name).not.toBeFocused();
    await expect(error).toBeVisible();

    await name.fill("あ".repeat(12));
    await expect(error).not.toBeVisible();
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

  test("画像を選ぶと新しいパスにアップロードされ、保存すると表示が変わる", async ({ page }) => {
    await page.goto("/profile");
    const avatarImage = page.getByRole("img", { name: "プロフィール画像" });

    // 1 回目: 本人のフォルダの新しいパスにアップロードされる
    const firstPath = await uploadAvatar(page);
    expect(firstPath).toMatch(/^[0-9a-f-]{36}\/[0-9a-f-]{36}$/);
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByText("プロフィールを更新しました")).toBeVisible();

    // next/image の URL には、元画像の URL がエンコードされて入っている
    await page.goto("/profile");
    await expect(avatarImage).toHaveAttribute("src", new RegExp(encodeURIComponent(firstPath)));

    // 2 回目: 別のパスになり、保存すると新しい画像に変わる
    const secondPath = await uploadAvatar(page);
    expect(secondPath).not.toBe(firstPath);
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByText("プロフィールを更新しました")).toBeVisible();

    await page.goto("/profile");
    await expect(avatarImage).toHaveAttribute("src", new RegExp(encodeURIComponent(secondPath)));
  });
});
