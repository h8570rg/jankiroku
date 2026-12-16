-- アバター画像の保存方法を作り直す。
--
-- 1. profiles.avatar_url（完全な公開 URL）を avatar_path（avatars バケット内のパス）に変える。
--    表示用の URL はアプリ側で getPublicUrl(path) を使って作る。
-- 2. check 制約で、パスが本人のフォルダ（`{user_id}/`）の中を指すことを DB で保証する。
--    PostgREST を直接呼んでも、外部 URL や他人のパスは入らない。
-- 3. avatars バケットにファイル形式とサイズの制限を付ける。
-- 4. 上書き（upsert）をやめ、アップロードのたびに新しいパスを使う。
--    そのため update ポリシーを消し、古いファイルを消すための delete ポリシーを足す。

-- ---------------------------------------------------------------------------
-- profiles.avatar_url → avatar_path
-- ---------------------------------------------------------------------------

alter table public.profiles rename column avatar_url to avatar_path;

-- 既存の値は `{SUPABASE_URL}/storage/v1/object/public/avatars/{uid}/avatar?t=...`。
-- バケット内のパス（`{uid}/avatar`）だけを取り出す。
update public.profiles
set avatar_path = substring(avatar_path from '/storage/v1/object/public/avatars/([^?#]+)')
where avatar_path is not null;

-- 取り出せなかったもの、本人のフォルダ以外を指すもの（ゲストを含む）は消す
update public.profiles
set avatar_path = null
where avatar_path is not null
  and (
    user_id is null
    or not starts_with(avatar_path, user_id::text || '/')
    or avatar_path !~ '^[^/]+/[A-Za-z0-9_-]+(\.[A-Za-z0-9]+)?$'
  );

-- パスは `{user_id}/{ファイル名}` の形だけを許す。
-- ファイル名に `/` や `..` を含められないようにし、本人のフォルダの外を指せないようにする。
alter table public.profiles
  add constraint profiles_avatar_path_check check (
    avatar_path is null
    or (
      user_id is not null
      and starts_with(avatar_path, user_id::text || '/')
      and avatar_path ~ '^[^/]+/[A-Za-z0-9_-]+(\.[A-Za-z0-9]+)?$'
    )
  );

-- 列単位の update 権限は列の rename に追従するが、意図を明示するため付け直す
revoke update on table public.profiles from authenticated;
grant update (name, display_id, avatar_path) on table public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- avatars バケット
-- ---------------------------------------------------------------------------

-- lib/config.ts の AVATAR_MAX_SIZE / AVATAR_ALLOWED_TYPES と揃える
update storage.buckets
set
  file_size_limit = 2 * 1024 * 1024,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'avatars';

-- 上書きしないので update は不要。既存ファイルを差し替えられないように消す
drop policy if exists "Users can update own avatar" on storage.objects;

-- プロフィールの保存後に古いファイルを消すため、本人のフォルダだけ削除を許す
create policy "Users can delete own avatar"
  on storage.objects
  as permissive
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
