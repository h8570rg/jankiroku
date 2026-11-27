import { z } from "zod";
import { coerceFormValue, schema } from "@/lib/utils/schema";

export const requestOtpSchema = coerceFormValue(
  z.object({
    email: schema.email,
  }),
);
