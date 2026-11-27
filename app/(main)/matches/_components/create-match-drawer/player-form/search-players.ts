"use server";

import { searchPlayers as searchPlayersData } from "@/lib/data/player";
import type { Player } from "@/lib/type";

export async function searchPlayers(text: string): Promise<Player[]> {
  if (typeof text !== "string" || !text) {
    return [];
  }

  return searchPlayersData({ text });
}
