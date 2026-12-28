import "server-only";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { AVATAR_BUCKET } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import type { User, UserProfile } from "@/lib/type";

/**
 * proxy は JWT の署名と期限しか見ないため、他の端末でログアウトされたセッションや
 * 削除されたユーザーは、ここで Auth サーバーに問い合わせて初めて分かる。その場合は `/login` へ送る。
 */
export async function getUser(): Promise<User> {
  const supabase = await createClient();
  const userResponse = await supabase.auth.getUser();
  if (userResponse.error) {
    const { error } = userResponse;
    if (isAuthSessionMissingError(error) || error.code === "user_not_found") {
      redirect("/login");
    }
    throw error;
  }
  return userResponse.data.user;
}

/**
 * 未登録の可能性がある経路 (layout・/register・OAuth callback) 用。
 * 行がない、または name/display_id が未設定なら null を返す。
 */
export async function getNullableUserProfile(): Promise<UserProfile | null> {
  const supabase = await createClient();
  const user = await getUser();

  const profileResponse = await supabase.from("profiles").select().eq("id", user.id).maybeSingle();
  if (profileResponse.error) throw profileResponse.error;
  const row = profileResponse.data;
  if (!row || row.name === null || row.display_id === null) {
    return null;
  }
  return {
    id: row.id,
    name: row.name,
    displayId: row.display_id,
    avatarPath: row.avatar_path,
    userId: user.id,
  };
}

/**
 * (main) 配下の画面用。未登録のユーザーは `/register` へリダイレクトするので、
 * 呼び出し側には必ず `UserProfile` が返る。
 */
export async function getUserProfile(): Promise<UserProfile> {
  const userProfile = await getNullableUserProfile();
  if (!userProfile) {
    redirect("/register");
  }
  return userProfile;
}

/**
 * プロフィールを更新する。`avatarPath` を渡すと差し替え、渡さなければ今の画像のままにする。
 *
 * `avatarPath` は本人のフォルダ（`{userId}/`）の中を指す必要がある。
 * DB の check 制約（profiles_avatar_path_check）でも保証している。
 * 画像を差し替えたときは、保存を待たせないよう、応答を返したあとに古いファイルを消す。
 */
export async function updateUserProfile({
  name,
  displayId,
  avatarPath,
}: {
  name: string;
  displayId: string;
  avatarPath?: string;
}): Promise<
  { success: true; data: UserProfile } | { success: false; error: { code: "DISPLAY_ID_TAKEN" } }
> {
  const supabase = await createClient();
  const user = await getUser();

  const currentResponse = await supabase
    .from("profiles")
    .select("avatar_path")
    .eq("id", user.id)
    .single();
  if (currentResponse.error) throw currentResponse.error;
  const previousAvatarPath = currentResponse.data.avatar_path;

  const updatedResponse = await supabase
    .from("profiles")
    .update({
      name,
      display_id: displayId,
      avatar_path: avatarPath,
    })
    .eq("id", user.id)
    .select()
    .single();
  if (updatedResponse.error) {
    if (updatedResponse.error.code === "23505") {
      return { success: false, error: { code: "DISPLAY_ID_TAKEN" } };
    }
    throw updatedResponse.error;
  }
  const row = updatedResponse.data;
  if (row.name === null || row.display_id === null) {
    throw new Error("Updated user profile is missing name or display_id");
  }

  if (previousAvatarPath && previousAvatarPath !== row.avatar_path) {
    // after は再試行されないが、古いファイルが残っても表示には影響しない
    after(async () => {
      const { error } = await supabase.storage.from(AVATAR_BUCKET).remove([previousAvatarPath]);
      if (error) {
        console.error("Failed to remove previous avatar", error);
      }
    });
  }

  return {
    success: true,
    data: {
      id: row.id,
      name: row.name,
      displayId: row.display_id,
      avatarPath: row.avatar_path,
      userId: user.id,
    },
  };
}
