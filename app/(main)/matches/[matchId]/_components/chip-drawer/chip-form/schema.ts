import { z } from "zod";
import { coerceFormValue, schema } from "@/lib/utils/schema";

/**
 * @param playerIds 成績表の参加者。全員分のチップをまとめて受け付ける
 */
export const createAddChipSchema = ({ playerIds }: { playerIds: string[] }) =>
  coerceFormValue(
    z
      .object({
        playerChip: z.array(
          z.object({
            playerId: schema.playerId,
            chipCount: schema.chipCount,
          }),
        ),
      })
      .superRefine(({ playerChip }, ctx) => {
        const ids = playerChip.map(({ playerId }) => playerId);
        if (ids.length !== playerIds.length || !playerIds.every((id) => ids.includes(id))) {
          ctx.addIssue({
            code: "custom",
            message: "成績表の参加者と一致しません",
            path: ["playerChip"],
          });
        }
      })
      .superRefine(({ playerChip }, ctx) => {
        const total = playerChip.reduce((acc, { chipCount }) => acc + (chipCount ?? 0), 0);
        if (total !== 0) {
          ctx.addIssue({
            code: "custom",
            message: `チップの合計が0枚になるように入力してください\n現在: ${total.toLocaleString()}枚`,
            path: ["playerChip"],
          });
        }
      }),
  );
