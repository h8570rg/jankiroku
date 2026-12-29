import { expect, test } from "@playwright/test";
import {
  SEED_ALICE_ONLY_MATCH_ID,
  SEED_INCOMPLETE_MATCH_ID,
  SEED_OLDEST_MATCH_ID,
  SEED_PAST_MATCH_IDS_NEWEST_FIRST,
} from "./helpers";

test.describe("成績表 一覧ページ", () => {
  // 一覧のカードは、自分が参加していない成績表を受け取っても何も描画しない。
  // 画面では RLS の漏れに気づけないため、一覧と同じ取得処理を使う API の応答で確かめる
  test("他ユーザー単独の成績表は取得されない", async ({ page }) => {
    // アリス単独の対局（2020/1/15）が漏れていれば先頭に来る時点から取得する
    const response = await page.request.get("/api/matches", {
      params: { before: "2020-02-01T00:00:00Z" },
    });
    expect(response.ok()).toBe(true);

    const matches: { id: string }[] = await response.json();
    const ids = matches.map(({ id }) => id);
    expect(ids).toHaveLength(20);
    expect(ids).not.toContain(SEED_ALICE_ONLY_MATCH_ID);
  });

  // 成績表はルールや参加者より先に保存されるため、その間に一覧を開いてもエラーにならないことを確かめる
  test("作成途中の成績表は一覧から除かれる", async ({ page }) => {
    const response = await page.request.get("/api/matches", {
      params: { before: "2020-02-01T00:00:00Z" },
    });
    expect(response.ok()).toBe(true);

    const matches: { id: string }[] = await response.json();
    expect(matches.map(({ id }) => id)).not.toContain(SEED_INCOMPLETE_MATCH_ID);
  });

  test("成績表が新しい順に並び、スクロールすると続きが読み込まれる", async ({ page }) => {
    await page.goto("/matches");
    const cards = page.locator('a[href^="/matches/"]');
    const oldestCard = page.locator(`a[href="/matches/${SEED_OLDEST_MATCH_ID}"]`);

    // 1 ページ目は 20 件で、最も古い対局はまだ表示されない
    await expect(cards).toHaveCount(20);
    await expect(oldestCard).toHaveCount(0);

    // 最も古い対局が出るまでスクロールして続きを読み込む
    await expect(async () => {
      await cards.last().scrollIntoViewIfNeeded();
      await expect(oldestCard).toBeVisible({ timeout: 1000 });
    }).toPass();

    // 重複なく全件が並ぶ
    const paths = await cards.evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")),
    );
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.at(-1)).toBe(`/matches/${SEED_OLDEST_MATCH_ID}`);

    // 過去対局は新しい順で並ぶ
    const pastPaths = SEED_PAST_MATCH_IDS_NEWEST_FIRST.map((id) => `/matches/${id}`);
    expect(paths.filter((path) => path && pastPaths.includes(path))).toEqual(pastPaths);
  });

  test("ゲームを始めるボタンでドロワーが開き、キャンセルで閉じられる", async ({ page }) => {
    await page.goto("/matches");
    await expect(page.getByRole("tab", { name: "成績表" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "フレンド" })).toBeVisible();
    await page.getByRole("button", { name: "ゲームを始める" }).click();

    const dialog = page.getByRole("dialog", { name: "ゲーム作成" });
    await expect(dialog).toBeVisible();

    // ステッパー: 1. ルール設定, 2. プレイヤー選択
    await expect(dialog.getByText("ルール設定", { exact: true })).toBeVisible();
    await expect(dialog.getByText("プレイヤー選択", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "キャンセル" }).click();
    await expect(dialog).not.toBeVisible();
  });

  test("フレンドタブに切り替えられる", async ({ page }) => {
    await page.goto("/matches");
    await page.getByRole("tab", { name: "フレンド" }).click();
    await expect(page).toHaveURL("/friends");
    await expect(page.getByRole("searchbox", { name: /検索|ユーザーID/ })).toBeVisible();
  });
});
