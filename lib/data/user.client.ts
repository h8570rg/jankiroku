import { AVATAR_BUCKET } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";

const AVATAR_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * アバター画像を avatars バケットにアップロードし、バケット内のパスを返す。
 *
 * Supabase の推奨に従い、上書き（upsert）はせず毎回新しいパスに置く。
 * 上書きすると CDN やブラウザのキャッシュが古い画像を返し続けることがあり、
 * 保存前に今のアバターが差し替わってしまうため。
 * 古いファイルはプロフィールの保存が成功したときにサーバー側で消す。
 *
 * @see https://supabase.com/docs/guides/storage/cdn/fundamentals#cache-eviction
 */
export async function uploadAvatar(file: File): Promise<string> {
  const supabase = createClient();
  const userResponse = await supabase.auth.getUser();
  if (userResponse.error) throw userResponse.error;
  const user = userResponse.data.user;

  const extension = AVATAR_EXTENSIONS[file.type];
  const path = `${user.id}/${crypto.randomUUID()}${extension ? `.${extension}` : ""}`;

  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, file, { contentType: file.type });
  if (error) throw error;

  return path;
}
