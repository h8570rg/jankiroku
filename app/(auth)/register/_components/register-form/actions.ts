"use server";

import { parseSubmission, report } from "@conform-to/react/future";
import { redirect } from "next/navigation";
import { getUser, updateUserProfile } from "@/lib/data/user";
import { createClient } from "@/lib/supabase/server";
import { createUpdateProfileSchema } from "./schema";

export async function updateProfile(_prevState: unknown, formData: FormData) {
  const submission = parseSubmission(formData);
  const user = await getUser();
  const result = createUpdateProfileSchema(user.id).safeParse(submission.payload);

  if (!result.success) {
    return report(submission, {
      error: {
        issues: result.error.issues,
      },
    });
  }
  const { name, displayId, avatarPath } = result.data;

  const updateResult = await updateUserProfile({
    name,
    displayId,
    avatarPath,
  });

  if (!updateResult.success) {
    if (updateResult.error.code === "DISPLAY_ID_TAKEN") {
      return report(submission, {
        error: {
          fieldErrors: {
            displayId: ["このIDは既に使用されています。"],
          },
        },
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
