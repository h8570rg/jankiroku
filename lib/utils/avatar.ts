import { AVATAR_BUCKET } from "@/lib/config";

/**
 * `profiles.avatar_path`（avatars バケット内のパス）から表示用の公開 URL を作る。
 *
 * `getPublicUrl` は使わず、公式ドキュメントにある公開 URL の形式どおりに組み立てる。
 * 通信も認証も要らないため、Supabase クライアントなしでサーバーとクライアントの両方から呼べる。
 *
 * @see https://supabase.com/docs/guides/storage/serving/downloads 公開 URL の形式
 * @see https://supabase.com/docs/reference/javascript/storage-from-getpublicurl 自分で連結して作ってもよいという説明
 */
export function getAvatarUrl(avatarPath: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${AVATAR_BUCKET}/${avatarPath}`;
}
