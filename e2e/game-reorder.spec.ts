import { expect, type Page, test } from "@playwright/test";
import { SEED_4RULE_5PLAYER_MATCH_URL, TEST_USERS } from "./helpers";

// 四麻ルール・5人参加（持ち点25000・オカ30000・ウマなし・飛び賞10000）。点数の入力単位は100点
// ウマがなくても1着にはオカが付くため、同点の並び順は保存後の得点で確かめられる
const { me, alice, bob, carol, dave } = TEST_USERS;

type Row = [user: { name: string }, points: string];

function gameDialog(page: Page) {
  return page.getByRole("dialog", { name: "結果入力" });
}

function inputRow(page: Page, user: { name: string }) {
  return gameDialog(page).getByRole("listitem").filter({ hasText: user.name });
}

async function openDrawer(page: Page) {
  await page.getByRole("button", { name: "結果を入力する" }).click();
  await expect(gameDialog(page)).toBeVisible();
}

async function fillPoints(page: Page, rows: Row[]) {
  for (const [user, points] of rows) {
    await gameDialog(page).getByRole("spinbutton", { name: user.name }).fill(points);
  }
}

/** 上から順に、名前と点数の組み合わせを確かめる */
async function expectRows(page: Page, rows: Row[]) {
  const items = gameDialog(page).getByRole("listitem");
  await expect(items).toHaveCount(rows.length);
  for (const [index, [user, points]] of rows.entries()) {
    await expect(items.nth(index).getByRole("spinbutton", { name: user.name })).toHaveValue(points);
  }
}

async function move(page: Page, user: { name: string }, direction: "上へ移動" | "下へ移動") {
  await inputRow(page, user).getByRole("button", { name: direction }).click();
}

async function save(page: Page) {
  await gameDialog(page).getByRole("button", { name: "保存", exact: true }).click();
}

/** 最後に追加された半荘の得点を、参加者の順（me / alice / bob / carol / dave）に確かめる */
async function expectSavedScores(page: Page, scores: string[]) {
  await expect(gameDialog(page)).not.toBeVisible();
  const lastGame = page.getByRole("button").filter({ hasText: /^\d+/ }).last();
  await expect(lastGame.locator("div")).toHaveText([/^\d+$/, ...scores]);
}

test.describe("結果入力の並び替え (四麻ルール・5人参加)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(SEED_4RULE_5PLAYER_MATCH_URL);
    await openDrawer(page);
  });

  test("同点になったときだけ並び替えボタンが出て、両端では動かせない", async ({ page }) => {
    const upButtons = gameDialog(page).getByRole("button", { name: "上へ移動" });

    await fillPoints(page, [[me, "300"]]);
    await expect(upButtons).toHaveCount(0);

    await fillPoints(page, [[alice, "300"]]);
    await expect(upButtons).toHaveCount(5);
    await expect(inputRow(page, me).getByRole("button", { name: "上へ移動" })).toBeDisabled();
    await expect(inputRow(page, dave).getByRole("button", { name: "下へ移動" })).toBeDisabled();

    await fillPoints(page, [[alice, "310"]]);
    await expect(upButtons).toHaveCount(0);
  });

  test("並び替えなければ、上のプレイヤーの着順が上になる", async ({ page }) => {
    await fillPoints(page, [
      [me, "300"],
      [alice, "300"],
      [bob, "250"],
      [carol, "150"],
    ]);

    await save(page);
    await expectSavedScores(page, ["20", "0", "-5", "-15", ""]);
  });

  test("並び替えると名前と点数が一緒に動き、着順が入れ替わって保存される", async ({ page }) => {
    await fillPoints(page, [
      [me, "300"],
      [alice, "300"],
      [bob, "250"],
      [carol, "150"],
    ]);

    await move(page, alice, "上へ移動");
    await expectRows(page, [
      [alice, "300"],
      [me, "300"],
      [bob, "250"],
      [carol, "150"],
      [dave, ""],
    ]);

    await save(page);
    await expectSavedScores(page, ["0", "20", "-5", "-15", ""]);
  });

  test("未入力の行を挟んで動かしても、未入力のまま正しい人に保存される", async ({ page }) => {
    // bob が抜け番
    await fillPoints(page, [
      [me, "400"],
      [alice, "200"],
      [carol, "200"],
      [dave, "200"],
    ]);

    await move(page, bob, "上へ移動");
    await move(page, bob, "上へ移動");
    await move(page, carol, "上へ移動");
    await move(page, dave, "上へ移動");
    await expectRows(page, [
      [bob, ""],
      [me, "400"],
      [carol, "200"],
      [dave, "200"],
      [alice, "200"],
    ]);

    await save(page);
    await expectSavedScores(page, ["30", "-10", "", "-10", "-10"]);
  });

  test("並び替えた後に残り入力を押すと、押した人に入る", async ({ page }) => {
    await fillPoints(page, [
      [me, "300"],
      [alice, "300"],
      [carol, "150"],
    ]);

    await move(page, dave, "上へ移動");
    await move(page, me, "下へ移動");
    await inputRow(page, dave).getByRole("button", { name: "残り入力" }).click();
    await expectRows(page, [
      [alice, "300"],
      [me, "300"],
      [bob, ""],
      [dave, "250"],
      [carol, "150"],
    ]);

    await save(page);
    await expectSavedScores(page, ["0", "20", "", "-15", "-5"]);
  });

  test("並び替えた後にエラーになっても順番と点数が残り、直して保存できる", async ({ page }) => {
    await fillPoints(page, [
      [me, "300"],
      [alice, "300"],
      [bob, "250"],
      [carol, "100"],
    ]);
    await move(page, alice, "上へ移動");

    await save(page);
    await expect(gameDialog(page).getByText("5,000点足りません")).toBeVisible();
    await expectRows(page, [
      [alice, "300"],
      [me, "300"],
      [bob, "250"],
      [carol, "100"],
      [dave, ""],
    ]);

    await fillPoints(page, [[carol, "150"]]);
    await save(page);
    await expectSavedScores(page, ["0", "20", "-5", "-15", ""]);
  });

  test("並び替えてからキャンセルすると、開き直したときに元の順番と空欄に戻る", async ({ page }) => {
    await fillPoints(page, [
      [me, "300"],
      [alice, "300"],
    ]);
    await move(page, alice, "上へ移動");

    await gameDialog(page).getByRole("button", { name: "キャンセル" }).click();
    await expect(gameDialog(page)).not.toBeVisible();
    await openDrawer(page);

    await expectRows(page, [
      [me, ""],
      [alice, ""],
      [bob, ""],
      [carol, ""],
      [dave, ""],
    ]);
  });
});

test.describe("結果入力のエラーと飛び賞 (四麻ルール・5人参加)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(SEED_4RULE_5PLAYER_MATCH_URL);
    await openDrawer(page);
  });

  async function selectCrackBoxPlayer(page: Page, user: { name: string }) {
    await page.getByRole("button", { name: "飛ばした人" }).click();
    await page.getByRole("option", { name: user.name }).click();
  }

  test("点数の合計が多すぎるときは、差がマイナスを付けずに表示される", async ({ page }) => {
    await fillPoints(page, [
      [me, "400"],
      [alice, "300"],
      [bob, "200"],
      [carol, "110"],
    ]);

    await save(page);
    await expect(gameDialog(page).getByText(/\n1,000点多いです/)).toBeVisible();
  });

  for (const { label, user } of [
    { label: "点数が未入力の人", user: dave },
    { label: "飛ばされた本人", user: carol },
  ]) {
    test(`飛ばした人に${label}を選ぶとエラー`, async ({ page }) => {
      await fillPoints(page, [
        [me, "500"],
        [alice, "400"],
        [bob, "200"],
        [carol, "-100"],
      ]);
      await selectCrackBoxPlayer(page, user);

      await save(page);
      await expect(
        gameDialog(page).getByText("点数を入力した0点以上のプレイヤーを選択してください"),
      ).toBeVisible();
    });
  }

  test("飛ばした人を選んで保存すると、その人に飛び賞が入る", async ({ page }) => {
    await fillPoints(page, [
      [me, "500"],
      [alice, "400"],
      [bob, "200"],
      [carol, "-100"],
    ]);
    await selectCrackBoxPlayer(page, alice);

    await save(page);
    // alice: 40-30+10 / bob: 20-30 / carol: -10-30-10 / me: 残り全員の逆符号
    await expectSavedScores(page, ["40", "20", "-10", "-50", ""]);
  });
});
