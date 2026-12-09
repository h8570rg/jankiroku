import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Player } from "@/lib/type";
import { toAvatarUrl } from "./avatar";
import { getUser } from "./user";

/**
 * 登録済みプレイヤーのみを検索する。ゲストは含まれない。
 * 「フレンド済みか」の判定が必要な場合は呼び出し側で `getFriends()`
 * と組み合わせる。
 */
export async function searchPlayers({ text }: { text: string }): Promise<Player[]> {
  if (text === "") {
    return [];
  }

  const supabase = await createClient();
  const user = await getUser();

  /**
   * @see https://supabase.com/docs/guides/database/full-text-search?queryGroups=language&language=js#search-multiple-columns
   */
  const profilesResponse = await supabase
    .from("profiles")
    .select("*")
    .or(`name.ilike.%${text}%,display_id.ilike.%${text}%`)
    .not("display_id", "is", null)
    .not("name", "is", null)
    .not("user_id", "is", null)
    .neq("id", user.id);

  if (profilesResponse.error) throw profilesResponse.error;
  return profilesResponse.data.map((row) => ({
    id: row.id,
    // oxlint-disable-next-line typescript/no-non-null-assertion -- name IS NULL を query で除外
    name: row.name!,
    displayId: row.display_id,
    avatarUrl: toAvatarUrl(supabase, row.avatar_path),
  }));
}

/**
 * ゲストプレイヤーを新規作成する。auth.users には紐づかない。
 */
export async function createGuestPlayer({ name }: { name: string }): Promise<Player> {
  const supabase = await createClient();
  const user = await getUser();
  const response = await supabase
    .from("profiles")
    .insert({ name, created_by: user.id })
    .select()
    .single();
  if (response.error) throw response.error;
  return {
    id: response.data.id,
    name,
    displayId: response.data.display_id,
    avatarUrl: toAvatarUrl(supabase, response.data.avatar_path),
  };
}
