import "server-only";

import { z } from "zod";

const contactEmailSchema = z.email();

export function getOpenFoodFactsConfig() {
  const contactEmail = contactEmailSchema.safeParse(
    process.env.OPEN_FOOD_FACTS_CONTACT_EMAIL?.trim(),
  );
  const enabled =
    process.env.OPEN_FOOD_FACTS_LOOKUP_ENABLED === "true" &&
    process.env.OPEN_FOOD_FACTS_USAGE_FORM_COMPLETED === "true" &&
    contactEmail.success;

  if (!enabled || !contactEmail.success) {
    return { enabled: false as const };
  }

  return { enabled: true as const, contactEmail: contactEmail.data };
}
