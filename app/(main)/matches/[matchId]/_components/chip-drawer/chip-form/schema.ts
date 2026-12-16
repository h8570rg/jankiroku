import { z } from "zod";
import { coerceFormValue, schema } from "@/lib/utils/schema";

export const addChipSchema = coerceFormValue(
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
      const total = playerChip.reduce((acc, { chipCount }) => {
        return acc + (chipCount ?? 0);
      }, 0);
      if (total !== 0) {
        ctx.addIssue({
          code: "custom",
          message: `チップの合計が0枚になるように入力してください\n現在: ${total.toLocaleString()}枚`,
          path: ["playerChip"],
        });
      }
    }),
);
