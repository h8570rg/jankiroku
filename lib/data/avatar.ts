import type { SupabaseClient } from "@supabase/supabase-js";
import { AVATAR_BUCKET } from "@/lib/config";
import type { Database } from "@/lib/database.types";

/**
 * `profiles.avatar_path`（avatars バケット内のパス）から表示用の公開 URL を作る。
 * パスはアップロードのたびに変わるので、キャッシュ避けのクエリは付けない。
 */
export function toAvatarUrl(
  supabase: SupabaseClient<Database>,
  avatarPath: string | null,
): string | null {
  if (!avatarPath) return null;
  return supabase.storage.from(AVATAR_BUCKET).getPublicUrl(avatarPath).data.publicUrl;
}
