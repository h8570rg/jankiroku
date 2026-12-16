"use server";

import { parseSubmission, report } from "@conform-to/react/future";
import { refresh } from "next/cache";
import { addMatchPlayers } from "@/lib/data/match";
import { searchPlayers as searchPlayersData } from "@/lib/data/player";
import type { Player } from "@/lib/type";
import { updatePlayersSchema } from "./schema";

export async function updateMatchPlayers(
  matchId: string,
  existingPlayerIds: string[],
  _prevState: unknown,
  formData: FormData,
) {
  const submission = parseSubmission(formData);
  const result = updatePlayersSchema.safeParse(submission.payload);
  if (!result.success) {
    return report(submission, { error: { issues: result.error.issues } });
  }

  const newPlayerIds = result.data.playerIds.filter((id) => !existingPlayerIds.includes(id));

  if (newPlayerIds.length > 0) {
    await addMatchPlayers({
      matchId,
      playerIds: newPlayerIds,
      startOrder: existingPlayerIds.length,
    });
    refresh();
  }

  return report(submission, { error: null });
}

export async function searchPlayers(text: string): Promise<Player[]> {
  if (!text) {
    return [];
  }

  return searchPlayersData({ text });
}
