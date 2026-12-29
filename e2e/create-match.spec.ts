import { expect, type Page, test } from "@playwright/test";
import { TEST_USERS } from "./helpers";

async function openCreateMatchDrawer(page: Page) {
  await page.goto("/matches");
  await page.getByRole("button", { name: "ゲームを始める" }).click();
  await expect(page.getByRole("dialog", { name: "ゲーム作成" })).toBeVisible();
}

test.describe("ゲーム作成 - ルール設定", () => {
  test("四麻の選択肢と詳細設定が初期表示される", async ({ page }) => {
    await openCreateMatchDrawer(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });

    await expect(dialog.getByRole("radio", { name: "四麻" })).toBeChecked();

    for (const label of ["ゴットー", "ワンツー", "ワンスリー"]) {
      await expect(dialog.getByRole("radio", { name: label })).toBeVisible();
    }

    for (const label of ["テンイチ", "テンサン", "テンゴ", "テンピン", "リャンピン"]) {
      await expect(dialog.getByRole("radio", { name: label })).toBeVisible();
    }
    // "なし" はレート以外にもウマ/チップで3箇所あるので件数のみ確認
    await expect(dialog.getByRole("radio", { name: "なし" })).toHaveCount(3);

    await dialog.getByRole("button", { name: "詳細設定" }).click();
    await expect(dialog.getByRole("spinbutton", { name: "飛び賞" })).toHaveValue("10000");
    await expect(dialog.getByRole("spinbutton", { name: "持ち点" })).toHaveValue("25000");
    await expect(dialog.getByRole("spinbutton", { name: "オカ" })).toHaveValue("30000");
  });

  test("三麻に切り替えると、ウマの選択肢と持ち点・オカが3人用になる", async ({ page }) => {
    await openCreateMatchDrawer(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });

    await dialog.locator("label", { hasText: "三麻" }).click();
    await expect(dialog.getByRole("radio", { name: "三麻" })).toBeChecked();

    for (const label of ["ウマ10", "ウマ20", "ウマ30"]) {
      await expect(dialog.getByRole("radio", { name: label })).toBeVisible();
    }

    await dialog.getByRole("button", { name: "詳細設定" }).click();
    await expect(dialog.getByRole("spinbutton", { name: "持ち点" })).toHaveValue("35000");
    await expect(dialog.getByRole("spinbutton", { name: "オカ" })).toHaveValue("40000");
  });

  test("ウマ カスタム: 合計が0にならないとエラー", async ({ page }) => {
    await openCreateMatchDrawer(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });

    await dialog.locator("label", { hasText: "カスタム" }).nth(0).click();

    await dialog.getByRole("spinbutton", { name: "1着" }).fill("10");
    await dialog.getByRole("spinbutton", { name: "2着" }).fill("5");
    await dialog.getByRole("spinbutton", { name: "3着" }).fill("-5");
    await dialog.getByRole("spinbutton", { name: "4着" }).fill("-5");

    await dialog.getByRole("button", { name: "プレイヤー選択へ" }).click();
    await expect(dialog.getByText("ウマの合計が0になるように入力してください")).toBeVisible();
  });

  test("ウマ カスタム: エラーのままプリセットに変えるとエラーが隠れて次へ進める", async ({
    page,
  }) => {
    await openCreateMatchDrawer(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });
    const error = dialog.getByText("ウマを入力してください");

    await dialog.locator("label", { hasText: "カスタム" }).nth(0).click();
    await dialog.getByRole("button", { name: "プレイヤー選択へ" }).click();
    await expect(error).toHaveCount(4);

    await dialog.locator("label", { hasText: "ゴットー" }).click();
    await expect(error.filter({ visible: true })).toHaveCount(0);

    await dialog.getByRole("button", { name: "プレイヤー選択へ" }).click();
    await expect(dialog.getByRole("button", { name: "ゲーム開始" })).toBeVisible();
  });

  test("ウマ カスタム: 三麻では3着までの入力で次へ進める", async ({ page }) => {
    await openCreateMatchDrawer(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });

    await dialog.locator("label", { hasText: "三麻" }).click();
    await dialog.locator("label", { hasText: "カスタム" }).nth(0).click();
    await expect(dialog.getByRole("spinbutton", { name: "4着" })).not.toBeVisible();

    await dialog.getByRole("spinbutton", { name: "1着" }).fill("15");
    await dialog.getByRole("spinbutton", { name: "2着" }).fill("-5");
    await dialog.getByRole("spinbutton", { name: "3着" }).fill("-10");

    await dialog.getByRole("button", { name: "プレイヤー選択へ" }).click();
    await expect(dialog.getByRole("button", { name: "ゲーム開始" })).toBeVisible();
  });

  test("チップ カスタム: 負数だとエラー", async ({ page }) => {
    await openCreateMatchDrawer(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });

    // "チップ" のラジオグループ内でカスタムを選択
    // オプションカードのカスタムは2箇所（ウマとチップ）あるので2番目
    await dialog.locator("label", { hasText: "カスタム" }).nth(1).click();

    await dialog.getByRole("spinbutton", { name: "カスタム" }).fill("-100");

    await dialog.getByRole("button", { name: "プレイヤー選択へ" }).click();
    await expect(dialog.getByText("チップレートは0以上で入力してください")).toBeVisible();
  });

  test("詳細設定の各欄を空にすると、それぞれエラーになる", async ({ page }) => {
    await openCreateMatchDrawer(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });
    const fields = ["飛び賞", "持ち点", "オカ"];

    await dialog.getByRole("button", { name: "詳細設定" }).click();
    for (const field of fields) {
      await dialog.getByRole("spinbutton", { name: field }).fill("");
    }

    await dialog.getByRole("button", { name: "プレイヤー選択へ" }).click();
    for (const field of fields) {
      await expect(dialog.getByText(`${field}を入力してください`)).toBeVisible();
    }
  });

  test("不正な値のまま欄を離れてもエラーが残り、直すと次へ進める", async ({ page }) => {
    await openCreateMatchDrawer(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });
    const defaultPoints = dialog.getByRole("spinbutton", { name: "持ち点" });
    const error = dialog.getByText("持ち点は100点単位で入力してください");

    await dialog.getByRole("button", { name: "詳細設定" }).click();
    await defaultPoints.fill("25050");
    await dialog.getByRole("button", { name: "プレイヤー選択へ" }).click();
    await defaultPoints.pressSequentially("1");
    await defaultPoints.press("Tab");
    await expect(defaultPoints).not.toBeFocused();
    await expect(error).toBeVisible();

    await defaultPoints.fill("25000");
    await expect(error).not.toBeVisible();
    await dialog.getByRole("button", { name: "プレイヤー選択へ" }).click();
    await expect(dialog.getByRole("button", { name: "ゲーム開始" })).toBeVisible();
  });
});

test.describe("ゲーム作成 - プレイヤー選択", () => {
  async function goToPlayerStep(page: Page) {
    await openCreateMatchDrawer(page);
    await page.getByRole("button", { name: "プレイヤー選択へ" }).click();
    // ステップ2に到達
    await expect(page.getByRole("button", { name: "ゲーム開始" })).toBeVisible();
  }

  test("プレイヤー不足のエラーは、足りない間は残り、人数がそろうと消える", async ({ page }) => {
    await goToPlayerStep(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });
    const error = dialog.getByText("プレイヤーを4人以上選択してください");
    const togglePlayer = (name: string) =>
      dialog.getByRole("option", { name: new RegExp(name) }).click();

    await dialog.getByRole("button", { name: "ゲーム開始" }).click();
    await expect(error).toBeVisible();

    await togglePlayer(TEST_USERS.alice.name);
    await togglePlayer(TEST_USERS.bob.name);
    await expect(error).toBeVisible();

    await togglePlayer(TEST_USERS.carol.name);
    await expect(error).not.toBeVisible();

    await togglePlayer(TEST_USERS.carol.name);
    await expect(error).toBeVisible();
  });

  test("ユーザー検索結果から追加・削除できる", async ({ page }) => {
    await goToPlayerStep(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });

    await dialog.getByRole("searchbox").fill(TEST_USERS.alice.displayId);

    const option = dialog.getByRole("option", { name: new RegExp(TEST_USERS.alice.name) }).first();
    await expect(option).toBeVisible();

    await option.click();

    // クリック後、「選択中」パラグラフが表示されAliceが含まれるようになる
    await expect(dialog.getByText("選択中")).toBeVisible();
    // option + 選択中チップの2箇所でAliceの名前が登場
    await expect(dialog.getByText(TEST_USERS.alice.name)).toHaveCount(2);
  });

  test("戻るボタンで1ステップ目に戻れる", async ({ page }) => {
    await goToPlayerStep(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });

    await dialog.getByRole("button", { name: "戻る" }).click();
    await expect(dialog.getByRole("button", { name: "プレイヤー選択へ" })).toBeVisible();
  });

  test("新規プレイヤー作成: 空白だけで欄を離れてもエラーが残り、直すと消える", async ({ page }) => {
    await goToPlayerStep(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });

    await dialog.getByRole("option", { name: "新規プレイヤー作成" }).click();
    const modal = page.getByRole("dialog", { name: "新規プレイヤー作成" });
    const name = modal.getByRole("textbox");
    const error = modal.getByText("名前を入力してください");

    await modal.getByRole("button", { name: "決定" }).click();
    await name.pressSequentially(" ");
    await name.press("Tab");
    await expect(name).not.toBeFocused();
    await expect(error).toBeVisible();

    await name.fill("仮名");
    await expect(error).not.toBeVisible();
  });
});

test.describe("ゲーム作成 - 完了フロー", () => {
  test("四麻・プレイヤー4人を指定してゲームを開始できる", async ({ page }) => {
    await openCreateMatchDrawer(page);
    await page.getByRole("button", { name: "プレイヤー選択へ" }).click();

    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });

    // seedでalice/bob/carolはフレンドに登録されているため、検索不要でデフォルトリストから選択できる
    for (const user of [TEST_USERS.alice, TEST_USERS.bob, TEST_USERS.carol]) {
      await dialog
        .getByRole("option", { name: new RegExp(user.name) })
        .first()
        .click();
    }

    await dialog.getByRole("button", { name: "ゲーム開始" }).click();

    await expect(page).toHaveURL(/\/matches\/[a-f0-9-]+/);
    await expect(page.getByText(TEST_USERS.me.name).first()).toBeVisible();
    await expect(page.getByText(TEST_USERS.alice.name).first()).toBeVisible();
    await expect(page.getByText(TEST_USERS.bob.name).first()).toBeVisible();
    await expect(page.getByText(TEST_USERS.carol.name).first()).toBeVisible();

    await page.getByRole("button", { name: "ルールを確認" }).click();
    const ruleModal = page.getByRole("dialog", { name: "ルール" });
    await expect(ruleModal).toBeVisible();
    await expect(ruleModal.getByText("4人")).toBeVisible();
  });

  test("外して選び直したプレイヤーは最後に並ぶ", async ({ page }) => {
    await openCreateMatchDrawer(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });
    const { me, alice, bob, carol } = TEST_USERS;

    await dialog.getByRole("button", { name: "プレイヤー選択へ" }).click();
    for (const { name } of [alice, bob, carol, alice, alice]) {
      await dialog.getByRole("option", { name: new RegExp(name) }).click();
    }
    await dialog.getByRole("button", { name: "ゲーム開始" }).click();
    await expect(page).toHaveURL(/\/matches\/[a-f0-9-]+/);

    await page.getByRole("button", { name: "結果を入力する" }).click();
    const inputs = page.getByRole("dialog", { name: "結果入力" }).getByRole("spinbutton");
    await expect(inputs).toHaveCount(4);
    for (const [index, { name }] of [me, bob, carol, alice].entries()) {
      await expect(inputs.nth(index)).toHaveAccessibleName(name);
    }
  });

  // Cache Components では一覧ページが Activity で残るため、古い一覧のまま戻らないことを確かめる
  test("作成後に一覧へ戻ると、作った成績表が先頭に表示される", async ({ page }) => {
    await openCreateMatchDrawer(page);
    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });

    await dialog.locator("label", { hasText: "三麻" }).click();
    await dialog.getByRole("button", { name: "プレイヤー選択へ" }).click();
    for (const user of [TEST_USERS.alice, TEST_USERS.bob]) {
      await dialog
        .getByRole("option", { name: new RegExp(user.name) })
        .first()
        .click();
    }
    await dialog.getByRole("button", { name: "ゲーム開始" }).click();
    await expect(page).toHaveURL(/\/matches\/[a-f0-9-]+/);
    const createdPath = new URL(page.url()).pathname;

    await page.getByRole("link", { name: "戻る" }).click();
    await expect(page).toHaveURL("/matches");
    await expect(page.locator('main a[href^="/matches/"]').first()).toHaveAttribute(
      "href",
      createdPath,
    );
    await expect(page.getByRole("dialog", { name: "ゲーム作成" })).not.toBeVisible();
  });
});
