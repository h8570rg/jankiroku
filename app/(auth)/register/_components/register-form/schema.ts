import { z } from "zod";
import { coerceFormValue, schema } from "@/lib/utils/schema";

export const updateProfileSchema = coerceFormValue(
  z.object({
    name: schema.name,
    displayId: schema.displayId,
    avatarPath: schema.avatarPath,
  }),
);
