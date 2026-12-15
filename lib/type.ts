import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { calcMethods, rates } from "./config";

export type User = SupabaseUser;

/**
 * 画面に出せる人（マッチ・フレンド・検索・ゲスト）。
 * マッチ専用の別名ではなく、実体は `profiles` 行。
 *
 * - `id`: `profiles.id`
 * - `displayId`: 登録済みなら値あり、ゲストは `null`
 * - `avatarPath`: avatars バケット内のパス。未アップロードまたはゲストは `null`。表示用の URL は `getAvatarUrl` で作る
 *
 * 「値なし」は一貫して `null` で表現する (DB NULL と整合)。
 * `UserProfile` は構造的サブタイプとしてここに渡せる。
 */
export type Player = {
  id: string;
  name: string;
  displayId: string | null;
  avatarPath: string | null;
};

/**
 * ログインしている自分。登録済みの profile。
 * layout で未登録ユーザーは `/register` に redirect されるため、
 * (main) 配下では必ず登録済みとして扱える。
 *
 * - `id`: `profiles.id`（`userProfileId`）。登録ユーザーでは `userId` と同じ
 * - `userId`: `auth.users.id`
 */
export type UserProfile = {
  id: string;
  name: string;
  displayId: string;
  avatarPath: string | null;
  userId: string;
};

export type Match = {
  id: string;
  createdAt: string;
  players: MatchPlayer[];
  rule: Rule;
  games: Game[];
};

/**
 * マッチ参加者個別の試合成績を伴うプレイヤー。
 */
export type MatchPlayer = Player & {
  rankCounts: number[];
  averageRank: string | null;
  totalScore: number;
  chipCount: number | null;
  result: number;
};

export type CalcMethod = (typeof calcMethods)[number];
export type Rate = (typeof rates)[number];

export type Rule = {
  playersCount: number;
  defaultPoints: number;
  defaultCalcPoints: number;
  rate: Rate;
  chipRate: number;
  crackBoxBonus: number;
  calcMethod: CalcMethod;
  incline: {
    incline1: number;
    incline2: number;
    incline3: number;
    incline4: number;
  };
};

export type GamePlayer = {
  id: string;
  score: number;
  rank: number;
};

export type Game = {
  id: string;
  players: GamePlayer[];
};
