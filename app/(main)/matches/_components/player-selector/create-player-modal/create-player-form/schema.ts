import { z } from "zod";
import { coerceFormValue, schema } from "@/lib/utils/schema";

export const createPlayerSchema = coerceFormValue(
  z.object({
    name: schema.name,
  }),
);
