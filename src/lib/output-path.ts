import path from "path";
import { debugLog } from "./debug.js";

/**
 * Get the default output path from environment variables or the user's Documents folder.
 */
export function getDefaultOutputPath(): string {
  const envPath = process.env.DEFAULT_OUTPUT_PATH;
  debugLog(`DEFAULT_OUTPUT_PATH env var: ${envPath ?? "(unset)"}`);

  if (envPath) {
    const resolved = path.resolve(envPath.replace(/\//g, path.sep));
    debugLog(`Resolved output path: ${resolved}`);
    return resolved;
  }

  const homeDir = process.env.USERPROFILE || process.env.HOME;
  if (homeDir) {
    const fallback = path.join(homeDir, "Documents", "CVs");
    debugLog(`Using fallback path: ${fallback}`);
    return fallback;
  }

  const finalFallback = path.resolve("./generated-cvs");
  debugLog(`Using final fallback path: ${finalFallback}`);
  return finalFallback;
}
