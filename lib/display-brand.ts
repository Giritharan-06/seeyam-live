const legacyBrand = /\b(?:seeyam|siyam)\s+technologies\b(?:\s+pvt\.\s+ltd\.)?/gi;

export function displayBrand<T>(value: T): T {
  if (typeof value === "string") return value.replace(legacyBrand, "SEEYAM") as T;
  if (Array.isArray(value)) return value.map(displayBrand) as T;
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, displayBrand(child)])) as T;
  }
  return value;
}
