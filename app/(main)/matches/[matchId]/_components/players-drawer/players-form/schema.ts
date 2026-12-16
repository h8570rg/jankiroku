import { z } from "zod";
import { coerceFormValue, schema } from "@/lib/utils/schema";

export const updatePlayersSchema = coerceFormValue(
  z.object({
    playerIds: z.array(schema.playerId).min(1, "プレイヤーを1人以上選択してください"),
  }),
);
