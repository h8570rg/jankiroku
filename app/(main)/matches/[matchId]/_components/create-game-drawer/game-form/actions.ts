"use server";

import { parseSubmission, report } from "@conform-to/react/future";
import { refresh } from "next/cache";
import { createGame as createGameData } from "@/lib/data/game";
import type { Rule } from "@/lib/type";
import { calcPlayerScores } from "@/lib/utils/score";
import { createCreateGameSchema } from "./schema";

export async function createGame(
  matchId: string,
  rule: Rule,
  _prevState: unknown,
  formData: FormData,
) {
  const submission = parseSubmission(formData);

  const result = createCreateGameSchema({
    playersCount: rule.playersCount,
    defaultPoints: rule.defaultPoints,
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
