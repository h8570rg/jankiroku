import { parseSubmission } from "@conform-to/react/future";
import { getConstraints } from "@conform-to/zod/v4/future";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { requestOtpSchema } from "../../app/(auth)/login/_components/login-form/schema";
import { verifyOtpSchema } from "../../app/(auth)/login/verify/_components/verify-form/schema";
import { updateProfileSchema } from "../../app/(auth)/register/_components/register-form/schema";
import { createAddChipSchema } from "../../app/(main)/matches/[matchId]/_components/chip-drawer/chip-form/schema";
import { createCreateGameSchema } from "../../app/(main)/matches/[matchId]/_components/create-game-drawer/schema";
import { updatePlayersSchema } from "../../app/(main)/matches/[matchId]/_components/players-drawer/schema";
import { createPlayerStepSchema } from "../../app/(main)/matches/_components/create-match-drawer/player-form/schema";
import { ruleSchema } from "../../app/(main)/matches/_components/create-match-drawer/rule-form/schema";
import { createPlayerSchema } from "../../app/(main)/matches/_components/player-selector/create-player-modal/schema";
import { profileUpdateSchema } from "../../app/(main)/profile/_components/profile-form/schema";
import { coerceFormValue, schema } from "./schema";

/** フォーム送信と同じ形（文字列の FormData）から payload を作る */
function payload(entries: Record<string, string | string[]>) {
  const formData = new FormData();
  for (const [name, value] of Object.entries(entries)) {
    for (const v of [value].flat()) {
      formData.append(name, v);
    }
  }
  return parseSubmission(formData).payload;
}

function messages(result: { success: boolean; error?: z.ZodError }) {
  return result.error?.issues.map(({ path, message }) => ({ path: path.join("."), message }));
}

const ruleEntries = {
  playersCount: "4",
  "incline.presets": "0_0_0_0",
  crackBoxBonus: "10000",
  defaultPoints: "25000",
  defaultCalcPoints: "30000",
  calcMethod: "round",
  rate: "0",
  "chipRate.preset": "0",
};

describe("coerceFormValue", () => {
  const nameSchema = coerceFormValue(z.object({ name: schema.name }));

  it("前後の空白を取り除く", () => {
    expect(nameSchema.parse(payload({ name: "  東  " }))).toEqual({ name: "東" });
  });

  it("空白だけの入力は未入力として扱う", () => {
    expect(messages(nameSchema.safeParse(payload({ name: "   " })))).toEqual([
      { path: "name", message: "名前を入力してください" },
    ]);
  });

  it("個別のメッセージがない検証も日本語で返す", () => {
    const result = coerceFormValue(z.object({ e: z.enum(["a", "b"]) })).safeParse({ e: "c" });
    expect(result.error?.issues[0].message).toMatch(/無効な選択/);
  });
});

describe("ruleSchema", () => {
  it("数値に変換して返す", () => {
    expect(ruleSchema.parse(payload(ruleEntries))).toEqual({
      playersCount: 4,
      incline: "0_0_0_0",
      crackBoxBonus: 10000,
      defaultPoints: 25000,
      defaultCalcPoints: 30000,
      calcMethod: "round",
      rate: 0,
      chipRate: 0,
    });
  });

  it("数値でない値や小数、範囲外の値を受け付けない", () => {
    const result = ruleSchema.safeParse(
      payload({
        ...ruleEntries,
        crackBoxBonus: "abc",
        defaultPoints: "0",
        defaultCalcPoints: "1.5",
      }),
    );
    expect(messages(result)).toEqual([
      { path: "crackBoxBonus", message: "飛び賞を入力してください" },
      { path: "defaultPoints", message: "持ち点は100以上で入力してください" },
      { path: "defaultCalcPoints", message: "オカは整数で入力してください" },
    ]);
  });

  it("持ち点は 100 点単位だけを受け付ける", () => {
    expect(
      messages(ruleSchema.safeParse(payload({ ...ruleEntries, defaultPoints: "25050" }))),
    ).toEqual([{ path: "defaultPoints", message: "持ち点は100点単位で入力してください" }]);
  });

  it("選択肢にないレートを受け付けない", () => {
    expect(messages(ruleSchema.safeParse(payload({ ...ruleEntries, rate: "2" })))).toEqual([
      { path: "rate", message: "レートを選択してください" },
    ]);
  });

  it("ウマのカスタムは合計 0 を求め、三麻では 4 着を無視する", () => {
    const custom = {
      "incline.presets": "custom",
      "incline.custom.incline1": "10",
      "incline.custom.incline2": "0",
      "incline.custom.incline3": "-10",
      "incline.custom.incline4": "99",
    };
    expect(
      ruleSchema.parse(payload({ ...ruleEntries, ...custom, playersCount: "3" })).incline,
    ).toBe("10_0_-10_0");
    expect(messages(ruleSchema.safeParse(payload({ ...ruleEntries, ...custom })))).toEqual([
      { path: "incline.custom", message: "ウマの合計が0になるように入力してください" },
    ]);
  });

  it("ウマのプリセット選択時はカスタム欄の値を検証しない", () => {
    expect(
      ruleSchema.parse(payload({ ...ruleEntries, "incline.custom.incline1": "abc" })).incline,
    ).toBe("0_0_0_0");
  });

  it("チップのカスタムは 0 以上の整数だけを受け付ける", () => {
    const custom = { "chipRate.preset": "custom" };
    expect(
      ruleSchema.parse(payload({ ...ruleEntries, ...custom, "chipRate.custom": "300" })).chipRate,
    ).toBe(300);
    expect(
      messages(
        ruleSchema.safeParse(payload({ ...ruleEntries, ...custom, "chipRate.custom": "-1" })),
      ),
    ).toEqual([{ path: "chipRate.custom", message: "チップレートは0以上で入力してください" }]);
    expect(messages(ruleSchema.safeParse(payload({ ...ruleEntries, ...custom })))).toEqual([
      { path: "chipRate.custom", message: "チップレートを入力してください" },
    ]);
  });
});

describe("createCreateGameSchema", () => {
  const ids = [
    "00000000-0000-0000-0000-000000000001",
    "00000000-0000-0000-0000-000000000002",
    "00000000-0000-0000-0000-000000000003",
    "00000000-0000-0000-0000-000000000004",
    "00000000-0000-0000-0000-000000000005",
  ];
  const gameSchema = createCreateGameSchema({
    playersCount: 4,
    defaultPoints: 25000,
    playerIds: ids,
  });
  const players = (points: string[]) =>
    Object.fromEntries(
      points.flatMap((p, i) => [
        [`players[${i}].id`, ids[i]],
        [`players[${i}].points`, p],
      ]),
    );

  it("点数を入力した人だけを 100 点単位から戻して返す", () => {
    expect(gameSchema.parse(payload(players(["500", "300", "200", "", "0"])))).toEqual({
      players: [
        { id: ids[0], points: 50000 },
        { id: ids[1], points: 30000 },
        { id: ids[2], points: 20000 },
        { id: ids[4], points: 0 },
      ],
      crackBoxPlayerId: undefined,
    });
  });

  it("小数の点数を受け付けない", () => {
    expect(messages(gameSchema.safeParse(payload(players(["500.5", "300", "200", "0"]))))).toEqual([
      { path: "players.0.points", message: "点数は100点単位の整数で入力してください" },
    ]);
  });

  it("参加者でないプレイヤーを受け付けない", () => {
    const result = gameSchema.safeParse(
      payload({
        ...players(["500", "300", "200", "0"]),
        "players[0].id": ids[0].replace("1", "9"),
      }),
    );
    expect(messages(result)).toEqual([
      { path: "players.0.id", message: "成績表に参加していないプレイヤーです" },
    ]);
  });

  it("飛ばした人は 0 点以上のプレイヤーだけを選べる", () => {
    const busted = players(["700", "300", "100", "-100"]);
    expect(
      gameSchema.parse(payload({ ...busted, crackBoxPlayerId: ids[0] })).crackBoxPlayerId,
    ).toBe(ids[0]);
    expect(
      messages(gameSchema.safeParse(payload({ ...busted, crackBoxPlayerId: ids[3] }))),
    ).toEqual([
      { path: "crackBoxPlayerId", message: "点数を入力した0点以上のプレイヤーを選択してください" },
    ]);
    expect(
      messages(
        gameSchema.safeParse(
          payload({ ...players(["500", "300", "200", "0"]), crackBoxPlayerId: ids[0] }),
        ),
      ),
    ).toEqual([{ path: "crackBoxPlayerId", message: "0点を下回るプレイヤーがいません" }]);
  });
});

describe("createAddChipSchema", () => {
  const ids = ["00000000-0000-0000-0000-000000000001", "00000000-0000-0000-0000-000000000002"];
  const chipSchema = createAddChipSchema({ playerIds: ids });

  it("未入力の枚数は null として返す", () => {
    expect(
      chipSchema.parse(
        payload({
          "playerChip[0].playerId": ids[0],
          "playerChip[0].chipCount": "",
          "playerChip[1].playerId": ids[1],
          "playerChip[1].chipCount": "0",
        }),
      ),
    ).toEqual({
      playerChip: [
        { playerId: ids[0], chipCount: null },
        { playerId: ids[1], chipCount: 0 },
      ],
    });
  });

  it("参加者全員分でなければ受け付けない", () => {
    const result = chipSchema.safeParse(
      payload({ "playerChip[0].playerId": ids[0], "playerChip[0].chipCount": "0" }),
    );
    expect(messages(result)).toEqual([
      { path: "playerChip", message: "成績表の参加者と一致しません" },
    ]);
  });
});

describe("フォームの schema", () => {
  // useForm（configureForms）が getConstraints で読むので、読めない形（ルートの transform など）にしない
  it.each([
    ["requestOtpSchema", requestOtpSchema],
    ["verifyOtpSchema", verifyOtpSchema],
    ["updateProfileSchema", updateProfileSchema],
    ["profileUpdateSchema", profileUpdateSchema],
    ["createPlayerSchema", createPlayerSchema],
    ["ruleSchema", ruleSchema],
    ["createPlayerStepSchema", createPlayerStepSchema(4)],
    ["updatePlayersSchema", updatePlayersSchema],
    ["createAddChipSchema", createAddChipSchema({ playerIds: [] })],
    [
      "createCreateGameSchema",
      createCreateGameSchema({ playersCount: 4, defaultPoints: 25000, playerIds: [] }),
    ],
  ])("%s から制約を読み取れる", (_, formSchema) => {
    expect(() => getConstraints(formSchema)).not.toThrow();
  });
});
