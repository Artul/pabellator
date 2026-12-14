import {GrantItemsAdvancementData} from "./GrantItemsAdvancementData.js";
import {ChooseItemsAdvancementData} from "./ChooseItemsAdvancementData.js";

export const AdvancementRegistry = Object.freeze({
  [GrantItemsAdvancementData.type]: GrantItemsAdvancementData,
  [ChooseItemsAdvancementData.type]: ChooseItemsAdvancementData,
});
