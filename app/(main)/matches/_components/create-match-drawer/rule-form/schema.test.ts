import { describe, expect, it } from "vitest";
import { playersCount3DefaultValues, playersCount4DefaultValues, ruleSchema } from "./schema";

/** エラーを「欄の名前: 文言」の形で返す */
function getErrors(value: object) {
  return ruleSchema
    .safeParse(value)
    .error?.issues.map(({ path, message }) => `${path.join(".")}: ${message}`);
}

describe("ruleSchema", () => {
  it("初期値のままならエラーにならない", () => {
    expect(getErrors(playersCount4DefaultValues)).toBeUndefined();
    expect(getErrors(playersCount3DefaultValues)).toBeUndefined();
  });

  it("飛び賞・オカ・カスタムのチップレートは0でもエラーにならない", () => {
    expect(
      getErrors({
        ...playersCount4DefaultValues,
        crackBoxBonus: "0",
        defaultCalcPoints: "0",
        chipRate: { preset: "custom", custom: "0" },
      }),
    ).toBeUndefined();
  });

  it.each([
    { name: "四麻", defaultValues: playersCount4DefaultValues, playersCount: 4 },
    { name: "三麻", defaultValues: playersCount3DefaultValues, playersCount: 3 },
  ])("$nameのプリセットを、保存する値に変換する", ({ defaultValues, playersCount }) => {
    const presets = playersCount === 4 ? "10_5_-5_-10" : "10_0_-10_0";
    expect(
      ruleSchema.parse({ ...defaultValues, incline: { presets }, chipRate: { preset: "500" } }),
    ).toMatchObject({ playersCount, incline: presets, chipRate: 500 });
  });

  it.each([
    { name: "四麻", defaultValues: playersCount4DefaultValues, incline: "20_5_-10_-15" },
    // 三麻では、隠れた4着の欄に値が残っていても無視する
    { name: "三麻", defaultValues: playersCount3DefaultValues, incline: "20_5_-25_0" },
  ])("$nameのカスタムを、保存する値に変換する", ({ defaultValues, incline }) => {
    const [incline1, incline2, incline3] = incline.split("_");
    expect(
      ruleSchema.parse({
        ...defaultValues,
        incline: { presets: "custom", custom: { incline1, incline2, incline3, incline4: "-15" } },
        chipRate: { preset: "custom", custom: "300" },
      }),
    ).toMatchObject({ incline, chipRate: 300 });
  });

  it.each([
    { field: "crackBoxBonus", value: "", message: "飛び賞を入力してください" },
    { field: "crackBoxBonus", value: "1.5", message: "飛び賞は整数で入力してください" },
    { field: "crackBoxBonus", value: "-1", message: "飛び賞は0以上で入力してください" },
    { field: "defaultPoints", value: "", message: "持ち点を入力してください" },
    { field: "defaultPoints", value: "25050", message: "持ち点は100点単位で入力してください" },
    { field: "defaultPoints", value: "0", message: "持ち点は100以上で入力してください" },
    { field: "defaultCalcPoints", value: "", message: "オカを入力してください" },
    { field: "defaultCalcPoints", value: "1.5", message: "オカは整数で入力してください" },
    { field: "defaultCalcPoints", value: "-1", message: "オカは0以上で入力してください" },
  ])("$field が「$value」なら「$message」", ({ field, value, message }) => {
    expect(getErrors({ ...playersCount4DefaultValues, [field]: value })).toEqual([
      `${field}: ${message}`,
    ]);
  });

  it.each([
    { value: "", message: "チップレートを入力してください" },
    { value: "1.5", message: "チップレートは整数で入力してください" },
    { value: "-100", message: "チップレートは0以上で入力してください" },
  ])("チップのカスタムが「$value」なら「$message」", ({ value, message }) => {
    const chipRate = { preset: "custom", custom: value };
    expect(getErrors({ ...playersCount4DefaultValues, chipRate })).toEqual([
      `chipRate.custom: ${message}`,
    ]);
  });
});

describe("ruleSchema のウマのカスタム", () => {
  function getInclineErrors(
    defaultValues: object,
    [incline1, incline2, incline3, incline4]: string[],
  ) {
    return getErrors({
      ...defaultValues,
      incline: { presets: "custom", custom: { incline1, incline2, incline3, incline4 } },
    });
  }

  it("四麻で4着が空欄ならエラー", () => {
    expect(getInclineErrors(playersCount4DefaultValues, ["10", "5", "-5", ""])).toEqual([
      "incline.custom.incline4: ウマを入力してください",
    ]);
  });

  it("小数ならエラー", () => {
    expect(getInclineErrors(playersCount4DefaultValues, ["1.5", "5", "-5", "0"])).toEqual([
      "incline.custom.incline1: ウマは整数で入力してください",
    ]);
  });

  it("合計が0でなければ、ウマ全体のエラーになる", () => {
    expect(getInclineErrors(playersCount4DefaultValues, ["10", "5", "-5", "-5"])).toEqual([
      "incline.custom: ウマの合計が0になるように入力してください",
    ]);
  });

  it("三麻では4着が空欄でもエラーにならない", () => {
    expect(getInclineErrors(playersCount3DefaultValues, ["15", "-5", "-10", ""])).toBeUndefined();
  });
});
