import {GrantItemsAdvancementData} from "./GrantItemsAdvancementData.js";
import {ChooseItemsAdvancementData} from "./ChooseItemsAdvancementData.js";
import {ScaleValueAdvancementData} from "./ScaleValueAdvancementData.js";

export const AdvancementRegistry = Object.freeze({
  [GrantItemsAdvancementData.type]: GrantItemsAdvancementData,
  [ChooseItemsAdvancementData.type]: ChooseItemsAdvancementData,
  [ScaleValueAdvancementData.type]: ScaleValueAdvancementData,
});
