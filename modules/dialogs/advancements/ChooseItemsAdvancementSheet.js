import {GrantItemsAdvancementSheet} from "./GrantItemsAdvancementSheet.js";

export class ChooseItemsAdvancementSheet extends GrantItemsAdvancementSheet {
  static DEFAULT_OPTIONS = {
    ...super.DEFAULT_OPTIONS,
    actions: {
      ...super.DEFAULT_OPTIONS.actions,
    }
  }
  static PARTS = {
    ...super.PARTS,
    choose: { template: "systems/pabellator/templates/dialogs/advancements/choose-items/ChooseItemsSettings.hbs" },
  }
  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "header", "choose", "items"];
  }
}