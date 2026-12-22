const supportedLengths = new Set([8, 12, 13]);

function hasValidGtinCheckDigit(value: string) {
  const body = value.slice(0, -1);
  let sum = 0;
  let weight = 3;

  for (let index = body.length - 1; index >= 0; index -= 1) {
    sum += Number(body[index]) * weight;
    weight = weight === 3 ? 1 : 3;
  }

  return (10 - (sum % 10)) % 10 === Number(value.at(-1));
}

function expandUpcE(value: string) {
  const [numberSystem, ...rest] = value;
  const payload = rest.slice(0, 6).join("");
  const checkDigit = rest[6];
  if (!numberSystem || !checkDigit || !["0", "1", "2"].includes(numberSystem)) {
    return null;
  }

  const [a, b, c, d, e, f] = payload;
  if (!a || !b || !c || !d || !e || !f) return null;

  const manufacturerAndProduct =
    Number(f) <= 2
      ? `${a}${b}${f}0000${c}${d}${e}`
      : f === "3"
        ? `${a}${b}${c}00000${d}${e}`
        : f === "4"
          ? `${a}${b}${c}${d}00000${e}`
          : `${a}${b}${c}${d}${e}0000${f}`;

  return `${numberSystem}${manufacturerAndProduct}${checkDigit}`;
}

export function normalizeBarcode(input: string) {
  const normalized = input.trim().replace(/[\s-]/g, "");
  if (!/^\d+$/.test(normalized) || !supportedLengths.has(normalized.length)) {
    return null;
  }
  if (/^(\d)\1+$/.test(normalized)) return null;

  if (normalized.length === 8) {
    if (hasValidGtinCheckDigit(normalized)) return normalized;
    const expanded = expandUpcE(normalized);
    return expanded && hasValidGtinCheckDigit(expanded) ? normalized : null;
  }

  return hasValidGtinCheckDigit(normalized) ? normalized : null;
}
