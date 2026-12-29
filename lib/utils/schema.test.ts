import { describe, expect, it } from "vitest";
import { z } from "zod";
import { coerceFormValue, schema } from "./schema";

function getErrors(field: keyof typeof schema, value: string) {
  const formSchema = coerceFormValue(z.object({ value: schema[field] }));
  return formSchema.safeParse({ value }).error?.issues.map(({ message }) => message);
}

describe("schema", () => {
  it.each([
    { field: "email", value: "", message: "メールアドレスを入力してください" },
    {
      field: "email",
      value: "not-an-email",
      message: "メールアドレスを正しい形式で入力してください",
    },
    { field: "otp", value: "", message: "コードを入力してください" },
    { field: "otp", value: "123", message: "6桁のコードを入力してください" },
    { field: "otp", value: "1234567", message: "6桁のコードを入力してください" },
    { field: "name", value: "", message: "名前を入力してください" },
    { field: "name", value: " ", message: "名前を入力してください" },
    { field: "name", value: "あ".repeat(13), message: "名前は12文字以内で入力してください" },
    { field: "displayId", value: "", message: "ユーザーIDを入力してください" },
    { field: "displayId", value: "abc", message: "ユーザーIDは4文字以上で入力してください" },
    {
      field: "displayId",
      value: "a".repeat(13),
      message: "ユーザーIDは12文字以内で入力してください",
    },
    {
      field: "displayId",
      value: "ユーザー",
      message: "ユーザーIDは半角英数字のみで入力してください",
    },
    {
      field: "displayId",
      value: "abc_1",
      message: "ユーザーIDは半角英数字のみで入力してください",
    },
  ] as const)("$field が「$value」なら「$message」", ({ field, value, message }) => {
    expect(getErrors(field, value)).toEqual([message]);
  });

  it.each([
    { field: "email", value: "test@example.com" },
    { field: "otp", value: "012345" },
    { field: "name", value: "あ".repeat(12) },
    { field: "displayId", value: "abcd" },
    { field: "displayId", value: "a".repeat(12) },
  ] as const)("$field が「$value」ならエラーにならない", ({ field, value }) => {
    expect(getErrors(field, value)).toBeUndefined();
  });
});
