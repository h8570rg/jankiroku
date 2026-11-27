import { z } from "zod";
import { coerceFormValue, schema } from "@/lib/utils/schema";

/**
 * @param playerIds 成績表の参加者。これ以外のプレイヤーの点数は受け付けない
 */
export const createCreateGameSchema = ({
  playersCount,
  defaultPoints,
  playerIds,
}: {
  playersCount: number;
  defaultPoints: number;
  playerIds: string[];
}) => {
  const participantId = schema.playerId.refine(
    (id) => playerIds.includes(id),
    "成績表に参加していないプレイヤーです",
  );

  return coerceFormValue(
    z
      .object({
        // 点数を入力した人だけを残す（未入力の参加者はこの半荘に出ていない）
        players: z
          .array(
            z.object({
              id: participantId,
              points: schema.points.optional(),
            }),
          )
          .transform((players) =>
            players.flatMap(({ id, points }) => (points === undefined ? [] : [{ id, points }])),
          ),
        crackBoxPlayerId: participantId.optional(),
      })
      .superRefine(({ players }, ctx) => {
        const ids = players.map(({ id }) => id);
        if (new Set(ids).size !== ids.length) {
          ctx.addIssue({
            code: "custom",
            message: "同じプレイヤーが重複しています",
            path: ["players"],
          });
        }
      })
      .superRefine(({ players }, ctx) => {
        if (players.length !== playersCount) {
          ctx.addIssue({
            code: "custom",
            message: `${playersCount}人分の点数を入力してください`,
            path: ["players"],
          });
        }
      })
      .superRefine(({ players }, ctx) => {
        const total = players.reduce((acc, { points }) => acc + points, 0);
        const expected = playersCount * defaultPoints;
        if (total !== expected) {
          const diff = expected - total;
          ctx.addIssue({
            code: "custom",
            message: `点数の合計が${expected.toLocaleString()}点になるように入力してください\n${Math.abs(diff).toLocaleString()}点${diff > 0 ? "足りません" : "多いです"}`,
            path: ["players"],
          });
        }
      })
      .superRefine(({ players, crackBoxPlayerId }, ctx) => {
        if (crackBoxPlayerId === undefined) {
          return;
        }
        if (!players.some(({ points }) => points < 0)) {
          ctx.addIssue({
            code: "custom",
            message: "0点を下回るプレイヤーがいません",
            path: ["crackBoxPlayerId"],
          });
          return;
        }
        const crackBoxPlayer = players.find(({ id }) => id === crackBoxPlayerId);
        if (crackBoxPlayer === undefined || crackBoxPlayer.points < 0) {
          ctx.addIssue({
            code: "custom",
            message: "点数を入力した0点以上のプレイヤーを選択してください",
            path: ["crackBoxPlayerId"],
          });
        }
      }),
  );
};
