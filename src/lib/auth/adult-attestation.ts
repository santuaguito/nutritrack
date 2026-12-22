export function hasAdultAttestation(user: {
  user_metadata?: Record<string, unknown> | null;
} | null | undefined) {
  const timestamp = user?.user_metadata?.adult_attested_at;
  return typeof timestamp === "string" && Number.isFinite(Date.parse(timestamp));
}
