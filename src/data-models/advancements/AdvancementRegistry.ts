import { GrantItemsAdvancementData } from "./GrantItemsAdvancementData";
import { ChooseItemsAdvancementData } from "./ChooseItemsAdvancementData";
import { ScaleValueAdvancementData } from "./ScaleValueAdvancementData";

export const AdvancementRegistry = Object.freeze({
  [GrantItemsAdvancementData.type]: GrantItemsAdvancementData,
  [ChooseItemsAdvancementData.type]: ChooseItemsAdvancementData,
  [ScaleValueAdvancementData.type]: ScaleValueAdvancementData,
});
