"use server";

import { parseSubmission, report } from "@conform-to/react/future";
import { refresh } from "next/cache";
import { addMatchPlayers, getMatch } from "@/lib/data/match";
import { searchPlayers as searchPlayersData } from "@/lib/data/player";
import type { Player } from "@/lib/type";
import { schema } from "@/lib/utils/schema";
import { updatePlayersSchema } from "./schema";

/**
 * @param matchId クライアントで bind した値なので、検証してから既存の参加者をサーバーで取り直す
 */
export async function updateMatchPlayers(matchId: string, _prevState: unknown, formData: FormData) {
  const submission = parseSubmission(formData);

  if (!schema.matchId.safeParse(matchId).success) {
    return report(submission, { error: { formErrors: ["無効なリクエストです"] } });
  }

  const result = updatePlayersSchema.safeParse(submission.payload);
  if (!result.success) {
    return report(submission, { error: { issues: result.error.issues } });
  }

  const { players } = await getMatch({ matchId });
  const existingPlayerIds = players.map(({ id }) => id);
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
  if (typeof text !== "string" || !text) {
    return [];
  }

  return searchPlayersData({ text });
}
