import { expect, type Page, test } from "@playwright/test";
import {
  SEED_3PLAYER_MATCH_URL,
  SEED_4RULE_5PLAYER_MATCH_URL,
  SEED_MATCH_URL,
  SEED_OVERCAPACITY_MATCH_URL,
  TEST_USERS,
} from "./helpers";

// ゲーム結果: 残り入力は rule.playersCount - 1 人入力後に有効（ルール人数基準）
// チップ入力: 残り入力は players.length - 1 人入力後に有効（参加者全員基準）
// 点数入力の単位は100点単位 (e.g. "400" = 40000点)
// 4人・持ち点25000: 合計 1000 (= 100000 / 100)
// 3人・持ち点35000: 合計 1050 (= 105000 / 100)

const STANDARD_4_PLAYERS = [
  TEST_USERS.me,
  TEST_USERS.alice,
  TEST_USERS.bob,
  TEST_USERS.carol,
] as const;
const OVERCAPACITY_5_PLAYERS = [...STANDARD_4_PLAYERS, TEST_USERS.dave] as const;

async function clearChipFields(page: Page, users: readonly { name: string }[]) {
  for (const user of users) {
    await page.getByRole("spinbutton", { name: user.name }).fill("");
  }
}

async function expectChipFieldValues(
  page: Page,
  values: ReadonlyArray<{ user: { name: string }; value: string }>,
) {
  for (const { user, value } of values) {
    await expect(page.getByRole("spinbutton", { name: user.name })).toHaveValue(value);
  }
}

async function reopenChipDrawer(page: Page) {
  await page.getByRole("button", { name: "チップを入力する" }).click();
  await expect(page.getByRole("dialog", { name: "チップ入力" })).toBeVisible();
}

// ─────────────────────────────────────────
// ゲーム結果入力フォーム (四麻・4人)
// ─────────────────────────────────────────
test.describe("ゲーム結果入力フォーム (4人)", () => {
  async function openDrawer(page: Page) {
    await page.goto(SEED_MATCH_URL);
    await page.getByRole("button", { name: "結果を入力する" }).click();
    await expect(page.getByRole("dialog", { name: "結果入力" })).toBeVisible();
  }

  test("飛ばした人のエラーは、別の人を選んでも残り、「なし」に戻すと消える", async ({ page }) => {
    await openDrawer(page);
    const error = page.getByText("0点を下回るプレイヤーがいません");
    const selectCrackBoxPlayer = async (name: string) => {
      await page.getByRole("button", { name: "飛ばした人" }).click();
      await page.getByRole("option", { name }).click();
      await expect(page.getByRole("listbox")).not.toBeVisible();
    };

    await page.getByRole("spinbutton", { name: TEST_USERS.me.name }).fill("400");
    await page.getByRole("spinbutton", { name: TEST_USERS.alice.name }).fill("300");
    await page.getByRole("spinbutton", { name: TEST_USERS.bob.name }).fill("200");
    await page.getByRole("spinbutton", { name: TEST_USERS.carol.name }).fill("100");
    await selectCrackBoxPlayer(TEST_USERS.alice.name);
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(error).toBeVisible();

    await selectCrackBoxPlayer(TEST_USERS.bob.name);
    await expect(error).toBeVisible();

    await selectCrackBoxPlayer("なし");
    await expect(error).not.toBeVisible();
  });

  test("点数が小数だとエラーになり、欄を離れても残り、直すと消える", async ({ page }) => {
    await openDrawer(page);
    const points = page.getByRole("spinbutton", { name: TEST_USERS.me.name });
    const error = page.getByText("点数は100点単位の整数で入力してください");

    await points.fill("1.5");
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(error).toBeVisible();

    await points.pressSequentially("5");
    await points.press("Tab");
    await expect(points).not.toBeFocused();
    await expect(error).toBeVisible();

    await points.fill("400");
    await expect(error).not.toBeVisible();
  });

  test("残り入力ボタンは3人入力すると出て、自動補完して保存できる", async ({ page }) => {
    await openDrawer(page);
    const autoFillButtons = page.getByRole("button", { name: "残り入力" });

    await page.getByRole("spinbutton", { name: TEST_USERS.me.name }).fill("400");
    await page.getByRole("spinbutton", { name: TEST_USERS.alice.name }).fill("300");
    await expect(autoFillButtons).toHaveCount(0);

    await page.getByRole("spinbutton", { name: TEST_USERS.bob.name }).fill("200");
    await expect(autoFillButtons).toHaveCount(1);

    await autoFillButtons.click();
    await expect(page.getByRole("spinbutton", { name: TEST_USERS.carol.name })).toHaveValue("100");

    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "結果入力" })).not.toBeVisible();
    await expect(page.getByText("まだデータはありません")).not.toBeVisible();
  });
});

// ─────────────────────────────────────────
// ゲーム結果入力フォーム (三麻・3人)
// ─────────────────────────────────────────
test.describe("ゲーム結果入力フォーム (3人)", () => {
  async function openDrawer(page: Page) {
    await page.goto(SEED_3PLAYER_MATCH_URL);
    await page.getByRole("button", { name: "結果を入力する" }).click();
    await expect(page.getByRole("dialog", { name: "結果入力" })).toBeVisible();
  }

  test("3人分の入力欄だけが出て、2人入力すると残りを自動補完して保存できる", async ({ page }) => {
    await openDrawer(page);
    const autoFillButtons = page.getByRole("button", { name: "残り入力" });

    for (const user of [TEST_USERS.me, TEST_USERS.alice, TEST_USERS.bob]) {
      await expect(page.getByRole("spinbutton", { name: user.name })).toBeVisible();
    }
    await expect(page.getByRole("spinbutton", { name: TEST_USERS.carol.name })).not.toBeVisible();

    await page.getByRole("spinbutton", { name: TEST_USERS.me.name }).fill("450");
    await expect(autoFillButtons).toHaveCount(0);

    await page.getByRole("spinbutton", { name: TEST_USERS.alice.name }).fill("350");
    await expect(autoFillButtons).toHaveCount(1);

    await autoFillButtons.click();
    await expect(page.getByRole("spinbutton", { name: TEST_USERS.bob.name })).toHaveValue("250");

    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "結果入力" })).not.toBeVisible();
  });
});

// ─────────────────────────────────────────
// ゲーム結果入力フォーム (三麻ルール・参加者4人=超過)
// ─────────────────────────────────────────
test.describe("ゲーム結果入力フォーム (ルール人数超過: 三麻ルール・4人参加)", () => {
  async function openDrawer(page: Page) {
    await page.goto(SEED_OVERCAPACITY_MATCH_URL);
    await page.getByRole("button", { name: "結果を入力する" }).click();
    await expect(page.getByRole("dialog", { name: "結果入力" })).toBeVisible();
  }

  test("残り入力ボタンは2人入力したときだけ出て、残り1人が空欄のまま保存できる", async ({
    page,
  }) => {
    await openDrawer(page);
    const autoFillButtons = page.getByRole("button", { name: "残り入力" });

    for (const user of STANDARD_4_PLAYERS) {
      await expect(page.getByRole("spinbutton", { name: user.name })).toBeVisible();
    }

    await page.getByRole("spinbutton", { name: TEST_USERS.me.name }).fill("450");
    await expect(autoFillButtons).toHaveCount(0);

    await page.getByRole("spinbutton", { name: TEST_USERS.alice.name }).fill("350");
    await expect(autoFillButtons).toHaveCount(2);

    await page.getByRole("spinbutton", { name: TEST_USERS.bob.name }).fill("250");
    await expect(autoFillButtons).toHaveCount(0);

    await page.getByRole("spinbutton", { name: TEST_USERS.bob.name }).fill("");
    await expect(autoFillButtons).toHaveCount(2);
    await autoFillButtons.first().click();
    await expect(page.getByRole("spinbutton", { name: TEST_USERS.bob.name })).toHaveValue("250");
    await expect(page.getByRole("spinbutton", { name: TEST_USERS.carol.name })).toHaveValue("");

    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "結果入力" })).not.toBeVisible();
  });
});

// ─────────────────────────────────────────
// チップ入力フォーム (四麻・4人)
// ─────────────────────────────────────────
test.describe("チップ入力フォーム (4人)", () => {
  async function openDrawer(page: Page) {
    await page.goto(SEED_MATCH_URL);
    await page.getByRole("button", { name: "チップを入力する" }).click();
    await expect(page.getByRole("dialog", { name: "チップ入力" })).toBeVisible();
  }

  test("枚数が小数だとエラーになり、欄を離れても残り、直すと消える", async ({ page }) => {
    await openDrawer(page);
    const chipCount = page.getByRole("spinbutton", { name: TEST_USERS.me.name });
    const error = page.getByText("チップの枚数は整数で入力してください");

    await chipCount.fill("1.5");
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(error).toBeVisible();

    await chipCount.pressSequentially("5");
    await chipCount.press("Tab");
    await expect(chipCount).not.toBeFocused();
    await expect(error).toBeVisible();

    await chipCount.fill("1");
    await expect(error).not.toBeVisible();
  });

  test("チップ合計が0以外だとエラーメッセージが表示される", async ({ page }) => {
    await openDrawer(page);

    await page.getByRole("spinbutton", { name: TEST_USERS.me.name }).fill("5");
    await page.getByRole("spinbutton", { name: TEST_USERS.alice.name }).fill("3");
    await page.getByRole("spinbutton", { name: TEST_USERS.bob.name }).fill("-2");
    await page.getByRole("spinbutton", { name: TEST_USERS.carol.name }).fill("-1");

    await page.getByRole("button", { name: "保存", exact: true }).click();

    // 合計5 ≠ 0 のためエラー、ドロワーは閉じない
    await expect(page.getByText(/チップの合計が0枚になるように入力してください/)).toBeVisible();
    await expect(page.getByText("現在: 5枚")).toBeVisible();
    await expect(page.getByRole("dialog", { name: "チップ入力" })).toBeVisible();
  });

  test("残り入力ボタンは3人入力すると出て、自動補完して保存できる", async ({ page }) => {
    await openDrawer(page);
    await clearChipFields(page, STANDARD_4_PLAYERS);
    const autoFillButtons = page.getByRole("button", { name: "残り入力" });

    await page.getByRole("spinbutton", { name: TEST_USERS.me.name }).fill("5");
    await page.getByRole("spinbutton", { name: TEST_USERS.alice.name }).fill("-2");
    await expect(autoFillButtons).toHaveCount(0);

    await page.getByRole("spinbutton", { name: TEST_USERS.bob.name }).fill("-2");
    await expect(autoFillButtons).toHaveCount(1);

    await autoFillButtons.click();
    await expect(page.getByRole("spinbutton", { name: TEST_USERS.carol.name })).toHaveValue("-1");

    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "チップ入力" })).not.toBeVisible();
  });
});

// ─────────────────────────────────────────
// チップ入力フォーム (四麻ルール・参加者5人=超過)
// ─────────────────────────────────────────
test.describe("チップ入力フォーム (ルール人数超過: 四麻ルール・5人参加)", () => {
  async function openDrawer(page: Page) {
    await page.goto(SEED_4RULE_5PLAYER_MATCH_URL);
    await page.getByRole("button", { name: "チップを入力する" }).click();
    await expect(page.getByRole("dialog", { name: "チップ入力" })).toBeVisible();
  }

  test("残り入力ボタンは4人入力すると出て、自動補完して保存できる", async ({ page }) => {
    await openDrawer(page);
    await clearChipFields(page, OVERCAPACITY_5_PLAYERS);
    const autoFillButtons = page.getByRole("button", { name: "残り入力" });

    await page.getByRole("spinbutton", { name: TEST_USERS.me.name }).fill("5");
    await page.getByRole("spinbutton", { name: TEST_USERS.alice.name }).fill("-2");
    await page.getByRole("spinbutton", { name: TEST_USERS.bob.name }).fill("-1");
    await expect(autoFillButtons).toHaveCount(0);

    await page.getByRole("spinbutton", { name: TEST_USERS.carol.name }).fill("1");
    await expect(autoFillButtons).toHaveCount(1);

    await autoFillButtons.click();
    await expect(page.getByRole("spinbutton", { name: TEST_USERS.dave.name })).toHaveValue("-3");

    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "チップ入力" })).not.toBeVisible();
  });

  test("空欄と 0 は区別して保存され、開き直しても残る", async ({ page }) => {
    await openDrawer(page);
    await clearChipFields(page, OVERCAPACITY_5_PLAYERS);

    // 5人目だけ空欄
    await page.getByRole("spinbutton", { name: TEST_USERS.me.name }).fill("5");
    await page.getByRole("spinbutton", { name: TEST_USERS.alice.name }).fill("-2");
    await page.getByRole("spinbutton", { name: TEST_USERS.bob.name }).fill("-2");
    await page.getByRole("spinbutton", { name: TEST_USERS.carol.name }).fill("-1");
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "チップ入力" })).not.toBeVisible();
    await reopenChipDrawer(page);
    await expectChipFieldValues(page, [
      { user: TEST_USERS.me, value: "5" },
      { user: TEST_USERS.alice, value: "-2" },
      { user: TEST_USERS.bob, value: "-2" },
      { user: TEST_USERS.carol, value: "-1" },
      { user: TEST_USERS.dave, value: "" },
    ]);

    // 5人目に 0 を入力
    await page.getByRole("spinbutton", { name: TEST_USERS.dave.name }).fill("0");
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "チップ入力" })).not.toBeVisible();
    await reopenChipDrawer(page);
    await expectChipFieldValues(page, [
      { user: TEST_USERS.me, value: "5" },
      { user: TEST_USERS.alice, value: "-2" },
      { user: TEST_USERS.bob, value: "-2" },
      { user: TEST_USERS.carol, value: "-1" },
      { user: TEST_USERS.dave, value: "0" },
    ]);

    // 全員空欄
    await clearChipFields(page, OVERCAPACITY_5_PLAYERS);
    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "チップ入力" })).not.toBeVisible();
    await reopenChipDrawer(page);
    await expectChipFieldValues(
      page,
      OVERCAPACITY_5_PLAYERS.map((user) => ({ user, value: "" })),
    );
  });
});

// ─────────────────────────────────────────
// ゲーム結果入力フォーム (四麻ルール・参加者5人=超過)
// ─────────────────────────────────────────
test.describe("ゲーム結果入力フォーム (ルール人数超過: 四麻ルール・5人参加)", () => {
  async function openDrawer(page: Page) {
    await page.goto(SEED_4RULE_5PLAYER_MATCH_URL);
    await page.getByRole("button", { name: "結果を入力する" }).click();
    await expect(page.getByRole("dialog", { name: "結果入力" })).toBeVisible();
  }

  test("残り入力ボタンは3人入力したときだけ出て、5人目が空欄のまま保存できる", async ({ page }) => {
    await openDrawer(page);
    const autoFillButtons = page.getByRole("button", { name: "残り入力" });

    await page.getByRole("spinbutton", { name: TEST_USERS.me.name }).fill("400");
    await page.getByRole("spinbutton", { name: TEST_USERS.alice.name }).fill("300");
    await expect(autoFillButtons).toHaveCount(0);

    await page.getByRole("spinbutton", { name: TEST_USERS.bob.name }).fill("200");
    await expect(autoFillButtons).toHaveCount(2);

    await page.getByRole("spinbutton", { name: TEST_USERS.carol.name }).fill("100");
    await expect(autoFillButtons).toHaveCount(0);

    await page.getByRole("spinbutton", { name: TEST_USERS.carol.name }).fill("");
    await expect(autoFillButtons).toHaveCount(2);
    await autoFillButtons.first().click();
    await expect(page.getByRole("spinbutton", { name: TEST_USERS.carol.name })).toHaveValue("100");
    await expect(page.getByRole("spinbutton", { name: TEST_USERS.dave.name })).toHaveValue("");

    await page.getByRole("button", { name: "保存", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "結果入力" })).not.toBeVisible();
  });
});
