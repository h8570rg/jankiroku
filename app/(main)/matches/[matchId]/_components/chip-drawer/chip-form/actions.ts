"use server";

import { parseSubmission, report } from "@conform-to/react/future";
import { refresh } from "next/cache";
import { updateMatchPlayer } from "@/lib/data/match";
import { addChipSchema } from "./schema";

export async function addChip(matchId: string, _prevState: unknown, formData: FormData) {
  const submission = parseSubmission(formData);
  const result = addChipSchema.safeParse(submission.payload);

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
