"use server";

import { parseSubmission, report } from "@conform-to/react/future";
import { redirect } from "next/navigation";
import { updateUserProfile } from "@/lib/data/user";
import { createClient } from "@/lib/supabase/server";
import { updateProfileSchema } from "./schema";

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
  const result = updateProfileSchema.safeParse(submission.payload);

  if (!result.success) {
    return report(submission, { error: { issues: result.error.issues } });
  }
  const { name, displayId } = result.data;

  const updateResult = await updateUserProfile({
    name,
    displayId,
    avatarUrl,
  });

  if (!updateResult.success) {
    if (updateResult.error.code === "DISPLAY_ID_TAKEN") {
      return report(submission, {
        error: {
          fieldErrors: {
            displayId: ["このIDは既に使用されています"],
          },
        },
      });
    }
    if (updateResult.error.code === "INVALID_AVATAR_URL") {
      return report(submission, {
        error: { formErrors: ["画像をアップロードし直してください"] },
      });
    }
    throw new Error(`Unexpected updateUserProfile error: ${updateResult.error.code}`);
  }

  redirect("/matches");
}

export async function signOut() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/login");
}
