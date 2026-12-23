import { z } from "zod";
import { translateCurrent } from "@/client/lib/i18n";
import {
  HOSTED_PASSWORD_MAX_LENGTH,
  HOSTED_PASSWORD_MIN_LENGTH,
} from "@/lib/auth-options";

export const passwordSchema = z
  .string()
  .min(HOSTED_PASSWORD_MIN_LENGTH, {
    error: () =>
      translateCurrent("Password must be at least {arg0} characters.", {
        arg0: HOSTED_PASSWORD_MIN_LENGTH,
      }),
  })
  .max(HOSTED_PASSWORD_MAX_LENGTH, {
    error: () =>
      translateCurrent("Password must be at most {arg0} characters.", {
        arg0: HOSTED_PASSWORD_MAX_LENGTH,
      }),
  });
