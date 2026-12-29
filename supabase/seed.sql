-- E2Eテスト用ユーザー
-- supabase db reset 時に自動で投入される

-- handle_new_user トリガーにより profiles テーブルに自動挿入される
-- GoTrue が期待するカラムをすべて適切に設定する
INSERT INTO auth.users (
  instance_id, id, aud, role, email,
  encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  confirmation_token, recovery_token,
  email_change, email_change_token_new, email_change_token_current,
  reauthentication_token,
  is_sso_user, is_anonymous
) VALUES
(
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-1111-1111-111111111111',
  'authenticated', 'authenticated',
  'test@example.com',
  '',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(),
  '', '',
  '', '', '',
  '',
  false, false
),
(
  '00000000-0000-0000-0000-000000000000',
  '22222222-2222-2222-2222-222222222222',
  'authenticated', 'authenticated',
  'alice@example.com',
  '',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(),
  '', '',
  '', '', '',
  '',
  false, false
),
(
  '00000000-0000-0000-0000-000000000000',
  '33333333-3333-3333-3333-333333333333',
  'authenticated', 'authenticated',
  'bob@example.com',
  '',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(),
  '', '',
  '', '', '',
  '',
  false, false
),
(
  '00000000-0000-0000-0000-000000000000',
  '44444444-4444-4444-4444-444444444444',
  'authenticated', 'authenticated',
  'carol@example.com',
  '',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(),
  '', '',
  '', '', '',
  '',
  false, false
),
-- friends.spec.ts だけがフレンドの追加・削除に使う
(
  '00000000-0000-0000-0000-000000000000',
  '77777777-7777-7777-7777-777777777777',
  'authenticated', 'authenticated',
  'ellen@example.com',
  '',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(),
  '', '',
  '', '', '',
  '',
  false, false
),
-- 新規サインアップ直後の想定（display_id, name は NULL のまま）
(
  '00000000-0000-0000-0000-000000000000',
  '55555555-5555-5555-5555-555555555555',
  'authenticated', 'authenticated',
  'unregistered@example.com',
  '',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(),
  '', '',
  '', '', '',
  '',
  false, false
);

INSERT INTO auth.identities (
  id, user_id, identity_data, provider, provider_id,
  last_sign_in_at, created_at, updated_at
) VALUES
(
  gen_random_uuid(),
  '11111111-1111-1111-1111-111111111111',
  jsonb_build_object('sub', '11111111-1111-1111-1111-111111111111', 'email', 'test@example.com'),
  'email',
  '11111111-1111-1111-1111-111111111111',
  now(), now(), now()
),
(
  gen_random_uuid(),
  '22222222-2222-2222-2222-222222222222',
  jsonb_build_object('sub', '22222222-2222-2222-2222-222222222222', 'email', 'alice@example.com'),
  'email',
  '22222222-2222-2222-2222-222222222222',
  now(), now(), now()
),
(
  gen_random_uuid(),
  '33333333-3333-3333-3333-333333333333',
  jsonb_build_object('sub', '33333333-3333-3333-3333-333333333333', 'email', 'bob@example.com'),
  'email',
  '33333333-3333-3333-3333-333333333333',
  now(), now(), now()
),
(
  gen_random_uuid(),
  '44444444-4444-4444-4444-444444444444',
  jsonb_build_object('sub', '44444444-4444-4444-4444-444444444444', 'email', 'carol@example.com'),
  'email',
  '44444444-4444-4444-4444-444444444444',
  now(), now(), now()
),
(
  gen_random_uuid(),
  '55555555-5555-5555-5555-555555555555',
  jsonb_build_object('sub', '55555555-5555-5555-5555-555555555555', 'email', 'unregistered@example.com'),
  'email',
  '55555555-5555-5555-5555-555555555555',
  now(), now(), now()
);

-- handle_new_user が profiles.id = auth.users.id で作成する。
-- ここでは表示用フィールドだけ埋める。
UPDATE public.profiles
  SET display_id = 'testuser', name = 'テストユーザー'
WHERE user_id = '11111111-1111-1111-1111-111111111111';
UPDATE public.profiles
  SET display_id = 'alice123', name = 'アリス'
WHERE user_id = '22222222-2222-2222-2222-222222222222';
UPDATE public.profiles
  SET display_id = 'bob123', name = 'ボブ'
WHERE user_id = '33333333-3333-3333-3333-333333333333';
UPDATE public.profiles
  SET display_id = 'carol123', name = 'キャロル'
WHERE user_id = '44444444-4444-4444-4444-444444444444';
UPDATE public.profiles
  SET display_id = 'ellen123', name = 'エレン'
WHERE user_id = '77777777-7777-7777-7777-777777777777';

-- testuser のフレンドとして alice, bob, carol を登録
-- （検索不要でデフォルトフレンド一覧から選択できるようにするため）
INSERT INTO public.friends (profile_id, friend_id) VALUES
  ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222'),
  ('11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333'),
  ('11111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444');

-- E2E用の事前マッチ（四麻・4人参加・ゲーム/チップ未入力）
-- match-detail.spec.ts から直接この id に遷移して使う
INSERT INTO public.matches (id, created_by, created_at) VALUES
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '11111111-1111-1111-1111-111111111111',
    now()
  );

INSERT INTO public.match_players (match_id, player_id, "order") VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 0),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444', 3);

INSERT INTO public.rules (
  match_id, players_count, rate, default_points, default_calc_points,
  crack_box_bonus, chip_rate, calc_method, incline, created_by, updated_by
) VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 4, 0, 25000, 30000,
  10000, 0, 'round', '0_0_0_0',
  '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'
);

-- E2E用の事前マッチ（三麻・3人参加・ゲーム/チップ未入力）
INSERT INTO public.matches (id, created_by, created_at) VALUES
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '11111111-1111-1111-1111-111111111111',
    now()
  );

INSERT INTO public.match_players (match_id, player_id, "order") VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 0),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 1),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333', 2);

INSERT INTO public.rules (
  match_id, players_count, rate, default_points, default_calc_points,
  crack_box_bonus, chip_rate, calc_method, incline, created_by, updated_by
) VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 3, 0, 35000, 40000,
  10000, 0, 'round', '0_0_0',
  '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'
);

-- E2E用の事前マッチ（三麻ルール・4人参加=ルール人数超過・ゲーム/チップ未入力）
INSERT INTO public.matches (id, created_by, created_at) VALUES
  (
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    '11111111-1111-1111-1111-111111111111',
    now()
  );

INSERT INTO public.match_players (match_id, player_id, "order") VALUES
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111111', 0),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222', 1),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '33333333-3333-3333-3333-333333333333', 2),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '44444444-4444-4444-4444-444444444444', 3);

INSERT INTO public.rules (
  match_id, players_count, rate, default_points, default_calc_points,
  crack_box_bonus, chip_rate, calc_method, incline, created_by, updated_by
) VALUES (
  'cccccccc-cccc-cccc-cccc-cccccccccccc', 3, 0, 35000, 40000,
  10000, 0, 'round', '0_0_0',
  '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'
);

-- E2E用の事前マッチ（ゲストプレイヤー追加テスト専用・三麻・3人・ゲーム/チップ未入力）
INSERT INTO public.matches (id, created_by, created_at) VALUES
  (
    'dddddddd-dddd-dddd-dddd-dddddddddddd',
    '11111111-1111-1111-1111-111111111111',
    now()
  );

INSERT INTO public.match_players (match_id, player_id, "order") VALUES
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', '11111111-1111-1111-1111-111111111111', 0),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', '22222222-2222-2222-2222-222222222222', 1),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', '33333333-3333-3333-3333-333333333333', 2);

INSERT INTO public.rules (
  match_id, players_count, rate, default_points, default_calc_points,
  crack_box_bonus, chip_rate, calc_method, incline, created_by, updated_by
) VALUES (
  'dddddddd-dddd-dddd-dddd-dddddddddddd', 3, 0, 35000, 40000,
  10000, 0, 'round', '0_0_0',
  '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'
);

-- E2E用ゲストプレイヤー（auth 未登録・5人超過テストの5人目として使用）
INSERT INTO public.profiles (id, name, user_id, created_by) VALUES
  (
    '00000000-6666-6666-6666-666666666666',
    'デイブ',
    NULL,
    '11111111-1111-1111-1111-111111111111'
  );

-- E2E用の事前マッチ（四麻ルール・5人参加=ルール人数超過・ゲーム/チップ未入力）
INSERT INTO public.matches (id, created_by, created_at) VALUES
  (
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
    '11111111-1111-1111-1111-111111111111',
    now()
  );

INSERT INTO public.match_players (match_id, player_id, "order") VALUES
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '11111111-1111-1111-1111-111111111111', 0),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '22222222-2222-2222-2222-222222222222', 1),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '33333333-3333-3333-3333-333333333333', 2),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '44444444-4444-4444-4444-444444444444', 3),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '00000000-6666-6666-6666-666666666666', 4);

INSERT INTO public.rules (
  match_id, players_count, rate, default_points, default_calc_points,
  crack_box_bonus, chip_rate, calc_method, incline, created_by, updated_by
) VALUES (
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 4, 0, 25000, 30000,
  10000, 0, 'round', '0_0_0_0',
  '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'
);

-- E2E用の事前マッチ（上と同じ四麻ルール・5人参加）。game-reorder.spec.ts のみが書き込む
INSERT INTO public.matches (id, created_by, created_at) VALUES
  ('0d000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', now());

INSERT INTO public.match_players (match_id, player_id, "order") VALUES
  ('0d000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 0),
  ('0d000000-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 1),
  ('0d000000-0000-0000-0000-000000000001', '33333333-3333-3333-3333-333333333333', 2),
  ('0d000000-0000-0000-0000-000000000001', '44444444-4444-4444-4444-444444444444', 3),
  ('0d000000-0000-0000-0000-000000000001', '00000000-6666-6666-6666-666666666666', 4);

INSERT INTO public.rules (
  match_id, players_count, rate, default_points, default_calc_points,
  crack_box_bonus, chip_rate, calc_method, incline, created_by, updated_by
) VALUES (
  '0d000000-0000-0000-0000-000000000001', 4, 0, 25000, 30000,
  10000, 0, 'round', '0_0_0_0',
  '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'
);

-- E2E用: testuser 非参加の対局（アリス単独）。RLS で testuser から見えないことを確認する
-- created_at は 2020-01-15。E2E はこの直後の日時から一覧を取得し、含まれないことを確かめる
INSERT INTO public.matches (id, created_by, created_at) VALUES
  (
    'ffffffff-ffff-ffff-ffff-ffffffffffff',
    '22222222-2222-2222-2222-222222222222',
    '2020-01-15 12:00:00+09'
  );

INSERT INTO public.match_players (match_id, player_id, "order") VALUES
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', '22222222-2222-2222-2222-222222222222', 0);

INSERT INTO public.rules (
  match_id, players_count, rate, default_points, default_calc_points,
  crack_box_bonus, chip_rate, calc_method, incline, created_by, updated_by
) VALUES (
  'ffffffff-ffff-ffff-ffff-ffffffffffff', 3, 0, 35000, 40000,
  10000, 0, 'round', '0_0_0',
  '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222'
);

-- E2E用: 一覧の並び順確認用の過去対局（testuser・アリス参加）
-- 古い順に INSERT し、match_players の物理順と created_at の降順が一致しないようにする
INSERT INTO public.matches (id, created_by, created_at) VALUES
  ('0a000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', '2021-03-01 12:00:00+09'),
  ('0a000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', '2022-08-20 12:00:00+09'),
  ('0a000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', '2023-05-10 12:00:00+09');

INSERT INTO public.match_players (match_id, player_id, "order") VALUES
  ('0a000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 0),
  ('0a000000-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 1),
  ('0a000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 0),
  ('0a000000-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 1),
  ('0a000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 0),
  ('0a000000-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222222', 1);

INSERT INTO public.rules (
  match_id, players_count, rate, default_points, default_calc_points,
  crack_box_bonus, chip_rate, calc_method, incline, created_by, updated_by
)
SELECT
  m.id, 3, 0, 35000, 40000,
  10000, 0, 'round', '0_0_0',
  '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'
FROM public.matches m
WHERE m.id IN (
  '0a000000-0000-0000-0000-000000000001',
  '0a000000-0000-0000-0000-000000000002',
  '0a000000-0000-0000-0000-000000000003'
);

-- E2E用: 一覧の無限スクロール確認用の古い対局（testuser 単独・25件）
-- 2015/1/2 〜 2015/1/26。1 ページ（20件）に収まらない件数にして、スクロールで続きが読み込まれることを確認する
INSERT INTO public.matches (id, created_by, created_at)
SELECT
  format('0b000000-0000-0000-0000-%s', lpad(n::text, 12, '0'))::uuid,
  '11111111-1111-1111-1111-111111111111',
  '2015-01-01 12:00:00+09'::timestamptz + n * interval '1 day'
FROM generate_series(1, 25) AS n;

INSERT INTO public.match_players (match_id, player_id, "order")
SELECT
  format('0b000000-0000-0000-0000-%s', lpad(n::text, 12, '0'))::uuid,
  '11111111-1111-1111-1111-111111111111',
  0
FROM generate_series(1, 25) AS n;

INSERT INTO public.rules (
  match_id, players_count, rate, default_points, default_calc_points,
  crack_box_bonus, chip_rate, calc_method, incline, created_by, updated_by
)
SELECT
  format('0b000000-0000-0000-0000-%s', lpad(n::text, 12, '0'))::uuid, 3, 0, 35000, 40000,
  10000, 0, 'round', '0_0_0',
  '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'
FROM generate_series(1, 25) AS n;

-- E2E用: 作成途中の対局（ルールと参加者が未保存）。一覧がエラーにならず、除かれることを確認する
INSERT INTO public.matches (id, created_by, created_at) VALUES
  (
    '0e000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    '2020-01-20 12:00:00+09'
  );

-- E2E用: 半荘の表示順確認用マッチ（三麻・3人・3半荘入力済み）
-- game-order テストのみが書き込む（他の E2E テストと分離）
-- games は created_at と逆の順（3 → 1 → 2 半荘目）で INSERT している。
-- 取得時に created_at で並べないと、DB の返却順のまま表示されて並びが崩れる
INSERT INTO public.matches (id, created_by, created_at) VALUES
  (
    '0c000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    now()
  );

INSERT INTO public.match_players (match_id, player_id, "order") VALUES
  ('0c000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 0),
  ('0c000000-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 1),
  ('0c000000-0000-0000-0000-000000000001', '33333333-3333-3333-3333-333333333333', 2);

INSERT INTO public.rules (
  match_id, players_count, rate, default_points, default_calc_points,
  crack_box_bonus, chip_rate, calc_method, incline, created_by, updated_by
) VALUES (
  '0c000000-0000-0000-0000-000000000001', 3, 0, 35000, 40000,
  10000, 0, 'round', '0_0_0',
  '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'
);

INSERT INTO public.games (id, match_id, created_by, created_at) VALUES
  ('0c000000-0000-0000-0000-0000000000c3', '0c000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', now() - interval '1 hour'),
  ('0c000000-0000-0000-0000-0000000000c1', '0c000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', now() - interval '3 hours'),
  ('0c000000-0000-0000-0000-0000000000c2', '0c000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', now() - interval '2 hours');

-- 半荘ごとに点数を変えて行を識別できるようにする（1半荘目: 11/0/-11, 2: 22/0/-22, 3: 33/0/-33）
INSERT INTO public.game_players (game_id, player_id, score, rank) VALUES
  ('0c000000-0000-0000-0000-0000000000c3', '11111111-1111-1111-1111-111111111111', 33, 1),
  ('0c000000-0000-0000-0000-0000000000c3', '22222222-2222-2222-2222-222222222222', 0, 2),
  ('0c000000-0000-0000-0000-0000000000c3', '33333333-3333-3333-3333-333333333333', -33, 3),
  ('0c000000-0000-0000-0000-0000000000c1', '11111111-1111-1111-1111-111111111111', 11, 1),
  ('0c000000-0000-0000-0000-0000000000c1', '22222222-2222-2222-2222-222222222222', 0, 2),
  ('0c000000-0000-0000-0000-0000000000c1', '33333333-3333-3333-3333-333333333333', -11, 3),
  ('0c000000-0000-0000-0000-0000000000c2', '11111111-1111-1111-1111-111111111111', 22, 1),
  ('0c000000-0000-0000-0000-0000000000c2', '22222222-2222-2222-2222-222222222222', 0, 2),
  ('0c000000-0000-0000-0000-0000000000c2', '33333333-3333-3333-3333-333333333333', -22, 3);
