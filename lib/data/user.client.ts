import { AVATAR_BUCKET } from "@/lib/config";

/** アップロードのたびにパスが変わり、同じ URL の中身は変わらないので 1 年キャッシュさせる */
const AVATAR_CACHE_SECONDS = 60 * 60 * 24 * 365;

/**
 * アバター画像を avatars バケットにアップロードし、バケット内のパスを返す。
 *
 * Supabase の推奨に従い、上書き（upsert）はせず毎回新しいパスに置く。
 * 上書きすると CDN やブラウザのキャッシュが古い画像を返し続けることがあり、
 * 保存前に今のアバターが差し替わってしまうため。
 * 古いファイルはプロフィールの保存が成功したときにサーバー側で消す。
 *
 * @see https://supabase.com/docs/guides/storage/cdn/smart-cdn#cache-eviction
 */
export async function uploadAvatar(file: File): Promise<string> {
  // Supabase のクライアントは大きいので、画像を選ぶまで読み込まない
  const { createClient } = await import("@/lib/supabase/client");
  const supabase = createClient();
  const userResponse = await supabase.auth.getUser();
  if (userResponse.error) throw userResponse.error;
  const user = userResponse.data.user;

  const path = `${user.id}/${crypto.randomUUID()}`;

  const { error } = await supabase.storage.from(AVATAR_BUCKET).upload(path, file, {
    cacheControl: String(AVATAR_CACHE_SECONDS),
  });
  if (error) throw error;

  return path;
}
