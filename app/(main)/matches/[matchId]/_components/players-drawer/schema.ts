import { z } from "zod";
import { coerceFormValue, schema } from "@/lib/utils/schema";

export const updatePlayersSchema = coerceFormValue(
  z.object({
    playerIds: schema.playerIds.min(1, "プレイヤーを1人以上選択してください"),
  }),
);
