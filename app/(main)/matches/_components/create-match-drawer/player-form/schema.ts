import { z } from "zod";
import { coerceFormValue, schema } from "@/lib/utils/schema";

export const createPlayerStepSchema = (playersCount: number) =>
  coerceFormValue(
    z.object({
      playerIds: schema.playerIds.min(
        playersCount,
        `プレイヤーを${playersCount}人以上選択してください`,
      ),
    }),
  );
