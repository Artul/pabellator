import type { PABELLATOR } from "../config"; // oder wo auch immer dein PABELLATOR-Objekt liegt
import { PaBellatorItem } from "../documents/PaBellatorItem";
import { PaBellatorActor } from "../documents/PaBellatorActor";
import { ArmorDataModel } from "../data-models/ArmorDataModel";
import { OrdinaryItemDataModel } from "../data-models/OrdinaryItemDataModel";

interface BabeleInstance {
  setSystemTranslationsDir(dir: string): void;
}

declare module "fvtt-types/configuration" {
  interface DataModelConfig {
    Actor: {
      character: typeof CharacterDataModel;
    };
    Item: {
      weapon: typeof WeaponDataModel;
      armor: typeof ArmorDataModel;
      loot: typeof OrdinaryItemDataModel;
      ordinary: typeof OrdinaryItemDataModel;
      species: typeof SpeciesDataModel;
    };
  }
  namespace Hooks {
    interface HookConfig {
      "babele.init": (babele: BabeleInstance) => void;
    }
  }
}

declare global {
  interface DocumentClassConfig {
    Actor: typeof PaBellatorActor;
    Item: typeof PaBellatorItem;
  }
  interface Values {
    "pabellator.enable-spectator-camera": boolean;
    "pabellator.spectator-user": string;
    "pabellator.image-popout-timeout": number;
  }
  interface CONFIG {
    PABELLATOR: typeof PABELLATOR;
    INITIALIZING?: boolean;
  }
}

export {};
