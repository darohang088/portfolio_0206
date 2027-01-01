// Overlay translated data onto the English original: same shape, arrays matched by position.
export function overlay<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base)) return base.map((b, i) => overlay(b, (over as unknown[])[i])) as T;
  if (typeof base === "object" && base !== null) {
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(over as Record<string, unknown>)) out[k] = overlay(out[k], v);
    return out as T;
  }
  return over as T;
}
