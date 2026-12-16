"use server";

import { parseSubmission, report } from "@conform-to/react/future";
import { refresh } from "next/cache";
import { getUserProfile, updateUserProfile } from "@/lib/data/user";
import { profileUpdateSchema } from "./schema";

export async function updateProfile(_prevState: unknown, formData: FormData) {
  const submission = parseSubmission(formData);
  const result = profileUpdateSchema.safeParse(submission.payload);

  if (!result.success) {
    return report(submission, {
      error: {
        issues: result.error.issues,
      },
    });
  }
  const { name, avatarPath } = result.data;

  const userProfile = await getUserProfile();
  if (!userProfile.displayId) {
    return report(submission, {
      error: { formErrors: ["プロフィールが見つかりません。"] },
    });
  }

  const updateResult = await updateUserProfile({
    name,
    displayId: userProfile.displayId,
    avatarPath,
  });

  if (!updateResult.success) {
    throw new Error(`Unexpected updateUserProfile error: ${updateResult.error.code}`);
  }

  refresh();
  return report(submission, {});
}
