"use server";

import { parseSubmission, report } from "@conform-to/react/future";
import { refresh } from "next/cache";
import { getMatch, updateMatchPlayer } from "@/lib/data/match";
import { schema } from "@/lib/utils/schema";
import { createAddChipSchema } from "./schema";

/**
 * @param matchId クライアントで bind した値なので、検証してから参加者をサーバーで取り直す
 */
export async function addChip(matchId: string, _prevState: unknown, formData: FormData) {
  const submission = parseSubmission(formData);

  if (!schema.matchId.safeParse(matchId).success) {
    return report(submission, { error: { formErrors: ["無効なリクエストです"] } });
  }
  const { players } = await getMatch({ matchId });

  const result = createAddChipSchema({ playerIds: players.map(({ id }) => id) }).safeParse(
    submission.payload,
  );

  if (!result.success) {
    return report(submission, { error: { issues: result.error.issues } });
  }

  await Promise.all(
    result.data.playerChip.map(({ playerId, chipCount }) =>
      updateMatchPlayer({ matchId, playerId, chipCount }),
    ),
  );

  refresh();

  return report(submission, { error: null });
}
