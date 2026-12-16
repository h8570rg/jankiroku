import { z } from "zod";
import { coerceFormValue, schema } from "@/lib/utils/schema";

export const profileUpdateSchema = coerceFormValue(
  z.object({
    name: schema.name,
    avatarPath: schema.avatarPath,
  }),
);
