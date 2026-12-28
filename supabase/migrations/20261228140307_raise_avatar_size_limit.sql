-- avatars バケットのサイズ制限を 2MB から 10MB に上げる。
-- スマホで撮った写真は 2MB を超えることが多く、そのまま選べるようにするため。
-- lib/config.ts の AVATAR_MAX_SIZE と揃える
update storage.buckets
set file_size_limit = 10 * 1024 * 1024
where id = 'avatars';
