"use server";

import { parseSubmission, report } from "@conform-to/react/future";
import { refresh } from "next/cache";
import { getUserProfile, updateUserProfile } from "@/lib/data/user";
import { profileUpdateSchema } from "./schema";

/**
 * @param avatarUrl アップロード済みの画像 URL。クライアントで bind した値なので、
 * updateUserProfile で本人の画像かどうかを確かめる
 */
export async function updateProfile(
  avatarUrl: string | undefined,
  _prevState: unknown,
  formData: FormData,
) {
  const submission = parseSubmission(formData);
  const result = profileUpdateSchema.safeParse(submission.payload);

  if (!result.success) {
    return report(submission, { error: { issues: result.error.issues } });
  }
  const { name } = result.data;

  const userProfile = await getUserProfile();
  if (!userProfile.displayId) {
    return report(submission, { error: { formErrors: ["プロフィールが見つかりません"] } });
  }

  const updateResult = await updateUserProfile({
    name,
    displayId: userProfile.displayId,
    // 変えていなければ送り直さない
    avatarUrl: avatarUrl === userProfile.avatarUrl ? undefined : avatarUrl,
  });

  if (!updateResult.success) {
    if (updateResult.error.code === "INVALID_AVATAR_URL") {
      return report(submission, {
        error: { formErrors: ["画像をアップロードし直してください"] },
      });
    }
    throw new Error(`Unexpected updateUserProfile error: ${updateResult.error.code}`);
  }

  refresh();
  return report(submission, { error: null });
}
