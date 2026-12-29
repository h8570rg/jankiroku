import { describe, expect, it } from "vitest";
import { createCreateGameSchema } from "./schema";

const RULE_4_PLAYERS = { playersCount: 4, defaultPoints: 25000 };
const RULE_3_PLAYERS = { playersCount: 3, defaultPoints: 35000 };

const playerIds = [1, 2, 3, 4, 5].map((n) => `${n}0000000-0000-0000-0000-000000000000`);

/**
 * 参加者の順に点数（100 点単位。空文字は未入力）を渡し、エラーを「欄の名前: 文言」の形で返す。
 * `crackBoxPlayer` は飛ばした人が何番目の参加者か
 */
function getErrors(
  rule: { playersCount: number; defaultPoints: number },
  pointsList: string[],
  crackBoxPlayer?: number,
) {
  return createCreateGameSchema(rule)
    .safeParse({
      players: pointsList.map((points, index) => ({ id: playerIds[index], points })),
      crackBoxPlayerId: crackBoxPlayer === undefined ? "" : playerIds[crackBoxPlayer],
    })
    .error?.issues.map(({ path, message }) => `${path.join(".")}: ${message}`);
}

describe("createCreateGameSchema", () => {
  it.each([
    { name: "四麻・4人", rule: RULE_4_PLAYERS, points: ["400", "300", "200", "100"] },
    {
      name: "四麻・5人（1人は未入力）",
      rule: RULE_4_PLAYERS,
      points: ["400", "300", "200", "100", ""],
    },
    { name: "三麻・3人", rule: RULE_3_PLAYERS, points: ["450", "350", "250"] },
    { name: "三麻・4人（1人は未入力）", rule: RULE_3_PLAYERS, points: ["450", "350", "250", ""] },
  ])("$name: ルールの人数分がそろい、合計が合えばエラーにならない", ({ rule, points }) => {
    expect(getErrors(rule, points)).toBeUndefined();
  });

  it.each([
    { name: "四麻", rule: RULE_4_PLAYERS, points: ["", "", "", ""] },
    { name: "三麻", rule: RULE_3_PLAYERS, points: ["", "", ""] },
  ])("$name: 未入力なら人数のエラー", ({ rule, points }) => {
    expect(getErrors(rule, points)).toContain(
      `players: ${rule.playersCount}人分の点数を入力してください`,
    );
  });

  it.each([
    { name: "四麻・5人", rule: RULE_4_PLAYERS, points: ["400", "300", "200", "100", "0"] },
    { name: "三麻・4人", rule: RULE_3_PLAYERS, points: ["450", "350", "250", "0"] },
  ])(
    "$name: ルールの人数より多く入力すると、合計が合っていても人数のエラー",
    ({ rule, points }) => {
      expect(getErrors(rule, points)).toEqual([
        `players: ${rule.playersCount}人分の点数を入力してください`,
      ]);
    },
  );

  it.each([
    {
      name: "四麻で多い",
      rule: RULE_4_PLAYERS,
      points: ["500", "250", "250", "100"],
      message: "点数の合計が100,000点になるように入力してください\n10,000点多いです",
    },
    {
      name: "三麻で少ない",
      rule: RULE_3_PLAYERS,
      points: ["450", "350", "200"],
      message: "点数の合計が105,000点になるように入力してください\n5,000点足りません",
    },
  ])("合計が$nameと、差をマイナスを付けずに示す", ({ rule, points, message }) => {
    expect(getErrors(rule, points)).toEqual([`players: ${message}`]);
  });

  it("0点を下回る人がいないのに飛ばした人を選ぶとエラー（0点ちょうどは下回らない）", () => {
    expect(getErrors(RULE_4_PLAYERS, ["400", "300", "300", "0"], 1)).toEqual([
      "crackBoxPlayerId: 0点を下回るプレイヤーがいません",
    ]);
  });

  it.each([
    { name: "点数が未入力の人", crackBoxPlayer: 4 },
    { name: "飛ばされた本人", crackBoxPlayer: 3 },
  ])("飛ばした人に$nameを選ぶとエラー", ({ crackBoxPlayer }) => {
    expect(getErrors(RULE_4_PLAYERS, ["500", "400", "200", "-100", ""], crackBoxPlayer)).toEqual([
      "crackBoxPlayerId: 点数を入力した0点以上のプレイヤーを選択してください",
    ]);
  });

  it("飛ばした人に0点以上の人を選べばエラーにならない", () => {
    expect(getErrors(RULE_4_PLAYERS, ["700", "0", "400", "-100", ""], 1)).toBeUndefined();
  });
});
