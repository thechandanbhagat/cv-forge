/**
 * Debug logging gated behind an explicit flag.
 * Enable with CV_FORGE_DEBUG=1 (or "true" / "yes").
 */
export function isDebugEnabled(): boolean {
  const value = process.env.CV_FORGE_DEBUG?.trim().toLowerCase();
  return value === "1" || value === "true" || value === "yes";
}

export function debugLog(message: string, ...details: unknown[]): void {
  if (!isDebugEnabled()) {
    return;
  }

  if (details.length === 0) {
    console.error(`[cv-forge] ${message}`);
    return;
  }

  console.error(`[cv-forge] ${message}`, ...details);
}
