// Safety-switch stand-in for this standalone app: sending pauses while a
// lockdown flag file exists at <DATA_DIR>/lockdown.json (sync read, so the
// wallet's synchronous checks keep working). The operator writes/removes it.
import fs from "node:fs";
import path from "node:path";
import { dataDir } from "./store.js";

export function deadmanActive() {
  try {
    return fs.existsSync(path.join(dataDir(), "lockdown.json"));
  } catch { return false; }
}
