import type { PABELLATOR } from "../config";
import { SpectatorCamera } from "../spectatorCamera";

export interface PaBellatorGlobal {
  config: typeof PABELLATOR;
  spectatorCamera?: SpectatorCamera;
}

declare global {
  var pabellator: PaBellatorGlobal;
}

export {};
