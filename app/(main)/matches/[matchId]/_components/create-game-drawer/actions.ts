"use server";

import { parseSubmission, report } from "@conform-to/react/future";
import { refresh } from "next/cache";
import { createGame as createGameData } from "@/lib/data/game";
import { getMatch } from "@/lib/data/match";
import { schema } from "@/lib/utils/schema";
import { calcPlayerScores } from "@/lib/utils/score";
import { createCreateGameSchema } from "./schema";

/**
 * @param matchId クライアントで bind した値なので、検証してからルールと参加者をサーバーで取り直す
 */
export async function createGame(matchId: string, _prevState: unknown, formData: FormData) {
  const submission = parseSubmission(formData);

  if (!schema.matchId.safeParse(matchId).success) {
    return report(submission, { error: { formErrors: ["無効なリクエストです"] } });
  }
  const { rule, players } = await getMatch({ matchId });

  const result = createCreateGameSchema({
    playersCount: rule.playersCount,
    defaultPoints: rule.defaultPoints,
    playerIds: players.map(({ id }) => id),
  }).safeParse(submission.payload);

  if (!result.success) {
    return report(submission, { error: { issues: result.error.issues } });
  }

  const playerScores = calcPlayerScores({
    players: result.data.players,
    rule,
    crackBoxPlayerId: result.data.crackBoxPlayerId,
  });

  await createGameData({
    matchId,
    gamePlayers: playerScores,
  });

  refresh();

  return report(submission, { error: null, reset: true });
}
