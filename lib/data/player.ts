import "server-only";
import { PLAYER_SEARCH_LIMIT } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import type { Player } from "@/lib/type";
import { getUser } from "./user";

/**
 * 登録済みプレイヤーのみを検索する。ゲストは含まれない。
 * 「フレンド済みか」の判定が必要な場合は呼び出し側で `getFriends()`
 * と組み合わせる。件数が多いときは、ユーザーID順に `PLAYER_SEARCH_LIMIT` 件まで返す。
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
    // 値に「,」や「)」が含まれても区切りと解釈されないように、二重引用符で囲む
    .or(`name.ilike."%${text}%",display_id.ilike."%${text}%"`)
    .not("display_id", "is", null)
    .not("name", "is", null)
    .not("user_id", "is", null)
    .neq("id", user.id)
    .order("display_id")
    .limit(PLAYER_SEARCH_LIMIT);

  if (profilesResponse.error) throw profilesResponse.error;
  return profilesResponse.data.map((row) => ({
    id: row.id,
    // oxlint-disable-next-line typescript/no-non-null-assertion -- name IS NULL を query で除外
    name: row.name!,
    displayId: row.display_id,
    avatarPath: row.avatar_path,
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
    avatarPath: response.data.avatar_path,
  };
}
