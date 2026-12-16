import { configureCoercion } from "@conform-to/zod/v4/future";
import { z } from "zod";
import {
  calcMethods,
  chipRatePresets,
  chipRatePresetValue,
  DISPLAY_ID_MAX_LENGTH,
  DISPLAY_ID_MIN_LENGTH,
  inclinesPresetsFor3Players,
  inclinesPresetsFor4Players,
  NAME_MAX_LENGTH,
  OTP_LENGTH,
  rates,
} from "@/lib/config";

// 個別にメッセージを書いていない検証（enum の範囲外など）も日本語で出す
z.config(z.locales.ja());

/**
 * フォームの値を schema の型に合わせて変換する。
 * 前後の空白は取り除き、空白だけの入力は未入力（undefined）として扱う。
 */
export const { coerceFormValue } = configureCoercion({
  stripEmptyString: (value) => {
    const trimmed = value.trim();
    return trimmed === "" ? undefined : trimmed;
  },
});

/** ID の検証に使う（bind した引数と、フォームの hidden 項目の両方） */
const id = z.guid();

type ChipRatePreset = (typeof chipRatePresets)[number];
const fixedChipRatePresets = chipRatePresets.filter(
  (preset): preset is Exclude<ChipRatePreset, "custom"> => preset !== "custom",
) as [Exclude<ChipRatePreset, "custom">, ...Exclude<ChipRatePreset, "custom">[]];

const inclineValue = z.number("ウマを入力してください").int("ウマは整数で入力してください");

/**
 * ウマ。カスタムを選んだときだけ各着順の値を必須にする（三麻は 3 着まで）。
 * 出力は DB に保存する "1着_2着_3着_4着" 形式の文字列。
 */
function inclineSchema(presets: readonly string[], playersCount: 3 | 4) {
  const fixedPresets = presets.filter((preset) => preset !== "custom") as [string, ...string[]];
  const custom = z.object({
    incline1: inclineValue,
    incline2: inclineValue,
    incline3: inclineValue,
    // 三麻では 4 着の入力欄を隠すだけなので、送られてきても無視する
    incline4: playersCount === 4 ? inclineValue : z.unknown().transform(() => 0),
  });

  return z
    .discriminatedUnion("presets", [
      z.object({ presets: z.enum(fixedPresets, "ウマを選択してください") }),
      z.object({
        presets: z.literal("custom"),
        custom: custom.refine(
          ({ incline1, incline2, incline3, incline4 }) =>
            incline1 + incline2 + incline3 + incline4 === 0,
          { message: "ウマの合計が0になるように入力してください", path: [] },
        ),
      }),
    ])
    .transform((incline) => {
      if (!("custom" in incline)) {
        return incline.presets;
      }
      const { incline1, incline2, incline3, incline4 } = incline.custom;
      return `${incline1}_${incline2}_${incline3}_${incline4}`;
    });
}

export const schema = {
  email: z
    .string("メールアドレスを入力してください")
    .pipe(z.email("メールアドレスを正しい形式で入力してください")),
  otp: z
    .string("コードを入力してください")
    .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), `${OTP_LENGTH}桁のコードを入力してください`),
  name: z
    .string("名前を入力してください")
    .max(NAME_MAX_LENGTH, `名前は${NAME_MAX_LENGTH}文字以内で入力してください`),
  displayId: z
    .string("ユーザーIDを入力してください")
    .min(DISPLAY_ID_MIN_LENGTH, `ユーザーIDは${DISPLAY_ID_MIN_LENGTH}文字以上で入力してください`)
    .max(DISPLAY_ID_MAX_LENGTH, `ユーザーIDは${DISPLAY_ID_MAX_LENGTH}文字以内で入力してください`)
    .regex(/^[a-zA-Z0-9]+$/, "ユーザーIDは半角英数字のみで入力してください"),
  matchId: id,
  playerId: id,
  /** 同じプレイヤーを重複して選べないようにする */
  playerIds: z
    .array(id)
    .refine((ids) => new Set(ids).size === ids.length, "同じプレイヤーが重複しています"),
  rate: z.literal(rates, "レートを選択してください"),
  calcMethod: z.enum(calcMethods, "計算方法を選択してください"),
  avatarPath: z.string().optional(),
  chipRate: z
    .discriminatedUnion("preset", [
      z.object({ preset: z.enum(fixedChipRatePresets, "チップを選択してください") }),
      z.object({
        preset: z.literal("custom"),
        custom: z
          .number("チップレートを入力してください")
          .int("チップレートは整数で入力してください")
          .min(0, "チップレートは0以上で入力してください"),
      }),
    ])
    .transform((chipRate) =>
      "custom" in chipRate
        ? chipRate.custom
        : // oxlint-disable-next-line typescript/no-non-null-assertion -- custom 以外のプリセットには値がある
          chipRatePresetValue[chipRate.preset]!,
    ),
  crackBoxBonus: z
    .number("飛び賞を入力してください")
    .int("飛び賞は整数で入力してください")
    .min(0, "飛び賞は0以上で入力してください"),
  // 結果入力の点数は 100 点単位なので、持ち点も 100 点単位でないと合計を合わせられない
  defaultPoints: z
    .number("持ち点を入力してください")
    .multipleOf(100, "持ち点は100点単位で入力してください")
    .positive("持ち点は100以上で入力してください"),
  defaultCalcPoints: z
    .number("オカを入力してください")
    .int("オカは整数で入力してください")
    .min(0, "オカは0以上で入力してください"),
  inclineFor4Players: inclineSchema(inclinesPresetsFor4Players, 4),
  inclineFor3Players: inclineSchema(inclinesPresetsFor3Players, 3),
  /** 入力は 100 点単位（"250" → 25000 点） */
  points: z
    .number("点数を入力してください")
    .int("点数は100点単位の整数で入力してください")
    .transform((points) => points * 100),
  /** 未入力はチップなし（null）として保存する */
  chipCount: z
    .number("チップの枚数を入力してください")
    .int("チップの枚数は整数で入力してください")
    .optional()
    .transform((chipCount) => chipCount ?? null),
};
