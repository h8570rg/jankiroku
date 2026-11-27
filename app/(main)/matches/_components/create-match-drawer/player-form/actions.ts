"use server";

import { parseSubmission, report } from "@conform-to/react/future";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { createMatch as createMatchData } from "@/lib/data/match";
import { getUserProfile } from "@/lib/data/user";
import { type RulePayload, ruleSchema } from "../rule-form/schema";
import { createPlayerStepSchema } from "./schema";

/**
 * @param rulePayload 前のステップで入力したルール。クライアントで bind した値なので、ここで検証し直す
 */
export async function createMatch(
  rulePayload: RulePayload,
  _prevState: unknown,
  formData: FormData,
) {
  const submission = parseSubmission(formData);

  const rule = ruleSchema.safeParse(rulePayload);
  if (!rule.success) {
    return report(submission, {
      error: {
        formErrors: ["ルールの設定が正しくありません。前のステップに戻って確認してください"],
      },
    });
  }

  const result = createPlayerStepSchema(rule.data.playersCount).safeParse(submission.payload);
  if (!result.success) {
    return report(submission, { error: { issues: result.error.issues } });
  }

  // 作成者は必ず参加する（画面でも外せないようにしている）
  const userProfile = await getUserProfile();
  if (!result.data.playerIds.includes(userProfile.id)) {
    return report(submission, {
      error: { fieldErrors: { playerIds: ["自分を参加者に含めてください"] } },
    });
  }

  const { id } = await createMatchData({
    ...rule.data,
    playerIds: result.data.playerIds,
  });

  // 一覧は遷移後も <Activity> で隠れて残る。ブラウザバックで戻ったときに新しい成績表が出るよう、先に更新しておく
  refresh();
  redirect(`/matches/${id}`);
}
