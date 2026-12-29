import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { GamePlayer } from "@/lib/type";
import { getUser } from "./user";

export async function createGame({
  matchId,
  gamePlayers,
}: {
  gamePlayers: GamePlayer[];
  matchId: string;
}): Promise<void> {
  const supabase = await createClient();
  const user = await getUser();

  const { data: game } = await supabase
    .from("games")
    .insert({
      match_id: matchId,
      created_by: user.id,
    })
    .select()
    .single()
    .throwOnError();

  // 1 回の insert にまとめ、一部の人の点数だけが保存されることを防ぐ
  await supabase
    .from("game_players")
    .insert(
      gamePlayers.map(({ id, score, rank }) => ({
        game_id: game.id,
        player_id: id,
        score,
        rank,
      })),
    )
    .throwOnError();
}

export async function deleteGame({ gameId }: { gameId: string }): Promise<void> {
  const supabase = await createClient();
  await supabase.from("games").delete().eq("id", gameId).throwOnError();
}
