import { GrantItemsAdvancementData } from "./GrantItemsAdvancementData";
import { ChooseItemsAdvancementData } from "./ChooseItemsAdvancementData";
import { ScaleValueAdvancementData } from "./ScaleValueAdvancementData";
import { AdvancementData } from "./AdvancementData";
import { ApplicationV2Constructor } from "../../types/ApplicationV2Constructor";
import { GrantItemsAdvancementSheet } from "../../applications/advancements/GrantItemsAdvancementSheet";
import { ScaleValueAdvancementSheet } from "../../applications/advancements/ScaleValueAdvancementSheet";
import { ChooseItemsAdvancementSheet } from "../../applications/advancements/ChooseItemsAdvancementSheet";

export interface AdvancementRegistryEntry<
  TData extends typeof AdvancementData = typeof AdvancementData,
> {
  dataClass: TData;
  sheetClass: ApplicationV2Constructor<{
    advancement: InstanceType<TData>;
  }> | null;
}

export const AdvancementRegistry = Object.freeze({
  [GrantItemsAdvancementData.type]: {
    dataClass: GrantItemsAdvancementData,
    sheetClass: GrantItemsAdvancementSheet,
  },
  [ChooseItemsAdvancementData.type]: {
    dataClass: ChooseItemsAdvancementData,
    sheetClass: ChooseItemsAdvancementSheet,
  },
  [ScaleValueAdvancementData.type]: {
    dataClass: ScaleValueAdvancementData,
    sheetClass: ScaleValueAdvancementSheet,
  },
} satisfies Record<string, AdvancementRegistryEntry<any>>);

export type AdvancementKey = keyof typeof AdvancementRegistry;
export type AdvancementDataClass =
  (typeof AdvancementRegistry)[AdvancementKey]["dataClass"];
export type AdvancementType = InstanceType<AdvancementDataClass>;
export type AdvancementModelMap = {
  [K in AdvancementKey]: (typeof AdvancementRegistry)[K]["dataClass"];
};
export const AdvancementDataModels = Object.freeze(
  Object.fromEntries(
    Object.entries(AdvancementRegistry).map(([type, entry]) => [
      type,
      entry.dataClass,
    ]),
  ) as AdvancementModelMap,
);
