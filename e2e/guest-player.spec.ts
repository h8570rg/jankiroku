import { expect, type Page, test } from "@playwright/test";
import { SEED_GUEST_ADD_MATCH_URL, TEST_USERS } from "./helpers";

async function openCreateMatchPlayerStep(page: Page) {
  await page.goto("/matches");
  await page.getByRole("button", { name: "ゲームを始める" }).click();
  const dialog = page.getByRole("dialog", { name: "ゲーム作成" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "プレイヤー選択へ" }).click();
  return dialog;
}

async function createGuestInDialog(dialog: ReturnType<Page["getByRole"]>, name: string) {
  await dialog.getByRole("option", { name: "新規プレイヤー作成" }).click();
  const modal = dialog.page().getByRole("dialog", { name: "新規プレイヤー作成" });
  await modal.getByRole("textbox").fill(name);
  await modal.getByRole("button", { name: "決定" }).click();
  await expect(modal).not.toBeVisible();
}

test.describe("ゲストプレイヤー", () => {
  test("ゲスト含む4人でマッチを作成すると詳細ページにゲストが表示される", async ({ page }) => {
    const dialog = await openCreateMatchPlayerStep(page);

    const guestName = `g${Date.now().toString().slice(-8)}`;
    await createGuestInDialog(dialog, guestName);

    // 既存フレンド 2 人を追加して計 4 人 (自分 + alice + bob + guest)
    for (const user of [TEST_USERS.alice, TEST_USERS.bob]) {
      await dialog
        .getByRole("option", { name: new RegExp(user.name) })
        .first()
        .click();
    }

    await dialog.getByRole("button", { name: "ゲーム開始" }).click();
    await expect(page).toHaveURL(/\/matches\/[a-f0-9-]+/);

    // マッチ詳細にゲスト名が表示される
    await expect(page.getByText(guestName).first()).toBeVisible();
  });

  test("プレイヤー追加ドロワーからゲストを追加 → 再読み込み後も残っている", async ({ page }) => {
    await page.goto(SEED_GUEST_ADD_MATCH_URL);
    await page.getByRole("button", { name: "プレイヤーを追加" }).click();

    const drawer = page.getByRole("dialog", { name: "プレイヤー選択" });
    await expect(drawer).toBeVisible();

    const guestName = `g${Date.now().toString().slice(-8)}`;
    await createGuestInDialog(drawer, guestName);

    await drawer.getByRole("button", { name: "決定" }).click();
    await expect(drawer).not.toBeVisible();

    await page.reload();
    await expect(page.getByText(guestName).first()).toBeVisible();
  });

  test("プレイヤーを追加した直後に、再読み込みなしで結果とチップの入力欄に出る", async ({
    page,
  }) => {
    await page.goto(SEED_GUEST_ADD_MATCH_URL);
    await page.getByRole("button", { name: "プレイヤーを追加" }).click();

    const drawer = page.getByRole("dialog", { name: "プレイヤー選択" });
    const guestName = `h${Date.now().toString().slice(-8)}`;
    await createGuestInDialog(drawer, guestName);
    await drawer.getByRole("button", { name: "決定" }).click();
    await expect(drawer).not.toBeVisible();

    for (const [button, title] of [
      ["結果を入力する", "結果入力"],
      ["チップを入力する", "チップ入力"],
    ]) {
      await page.getByRole("button", { name: button }).click();
      const dialog = page.getByRole("dialog", { name: title });
      await expect(dialog.getByRole("spinbutton", { name: guestName })).toBeVisible();
      await dialog.getByRole("button", { name: "キャンセル" }).click();
      await expect(dialog).not.toBeVisible();
    }
  });

  test("プレイヤーを選んで決定せずに閉じると、開き直したときに選択が残らない", async ({ page }) => {
    await page.goto(SEED_GUEST_ADD_MATCH_URL);
    await page.getByRole("button", { name: "プレイヤーを追加" }).click();

    const drawer = page.getByRole("dialog", { name: "プレイヤー選択" });
    // 名前は一覧に1つ、選ぶと「選択中」にもう1つ出る
    const carolNames = drawer.getByText(TEST_USERS.carol.name, { exact: true });
    await expect(carolNames).toHaveCount(1);
    await drawer.getByRole("option", { name: new RegExp(TEST_USERS.carol.name) }).click();
    await expect(carolNames).toHaveCount(2);

    await page.keyboard.press("Escape");
    await expect(drawer).not.toBeVisible();
    await page.getByRole("button", { name: "プレイヤーを追加" }).click();

    await expect(carolNames).toHaveCount(1);
  });

  test("新規プレイヤー作成でエラーを出して閉じると、開き直したときにエラーが残らない", async ({
    page,
  }) => {
    const dialog = await openCreateMatchPlayerStep(page);
    await dialog.getByRole("option", { name: "新規プレイヤー作成" }).click();

    const modal = page.getByRole("dialog", { name: "新規プレイヤー作成" });
    await modal.getByRole("button", { name: "決定" }).click();
    await expect(modal.getByText("名前を入力してください")).toBeVisible();

    await modal.getByRole("button", { name: "キャンセル" }).click();
    await expect(modal).not.toBeVisible();
    await dialog.getByRole("option", { name: "新規プレイヤー作成" }).click();

    await expect(modal.getByRole("textbox")).toBeVisible();
    await expect(modal.getByText("名前を入力してください")).not.toBeVisible();
  });

  test("マッチ作成のプレイヤー検索でゲストはヒットしない", async ({ page }) => {
    // 一意の名前でゲストを作っておく
    const dialog = await openCreateMatchPlayerStep(page);
    const guestName = `g${Date.now().toString().slice(-8)}`;
    await createGuestInDialog(dialog, guestName);

    // 同じドロワー内で検索 (selected には残るが search 結果には出ない)
    await dialog.getByRole("searchbox").fill(guestName);
    await expect(dialog.getByText("ユーザーが見つかりませんでした")).toBeVisible();
  });

  test("フレンド検索でゲストはヒットしない", async ({ page }) => {
    // 一意の名前でゲストを作成
    const dialog = await openCreateMatchPlayerStep(page);
    const guestName = `g${Date.now().toString().slice(-8)}`;
    await createGuestInDialog(dialog, guestName);

    // フレンド追加画面に移動して検索
    await page.goto("/friends/add");
    await page.getByRole("searchbox", { name: /検索|ユーザーID/ }).fill(guestName);

    await expect(page.getByText("見つかりませんでした")).toBeVisible();
  });
});
