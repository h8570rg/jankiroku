import { describe, expect, it } from "vitest";
import { addChipSchema } from "./schema";

/** 参加者の順に枚数（空文字は未入力）を渡す */
function parse(chipCounts: string[]) {
  return addChipSchema.safeParse({
    playerChip: chipCounts.map((chipCount, index) => ({
      playerId: `${index + 1}0000000-0000-0000-0000-000000000000`,
      chipCount,
    })),
  });
}

describe("addChipSchema", () => {
  it.each([
    { chipCounts: ["5", "3", "-2"], total: 6 },
    { chipCounts: ["5", "3", "-2", "-1"], total: 5 },
    { chipCounts: ["5", "3", "-2", "-1", "1"], total: 6 },
    { chipCounts: ["-1000", "", ""], total: "-1,000" },
  ])("合計が0枚でなければ、今の合計を添えてエラー: $chipCounts", ({ chipCounts, total }) => {
    expect(parse(chipCounts).error?.issues).toMatchObject([
      {
        path: ["playerChip"],
        message: `チップの合計が0枚になるように入力してください\n現在: ${total}枚`,
      },
    ]);
  });

  it("未入力は null、0 は 0 のまま扱う", () => {
    expect(parse(["5", "-5", "0", ""]).data?.playerChip.map(({ chipCount }) => chipCount)).toEqual([
      5,
      -5,
      0,
      null,
    ]);
  });
});
