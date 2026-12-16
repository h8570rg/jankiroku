import { z } from "zod";
import { coerceFormValue, schema } from "@/lib/utils/schema";

export const verifyOtpSchema = coerceFormValue(
  z.object({
    token: schema.otp,
  }),
);
