import { OrdinaryItemSheet } from "./OrdinaryItemSheet.ts";

export class ArmorSheet extends OrdinaryItemSheet {
  static PARTS = {
    ...super.PARTS,
    armor: { template: "systems/pabellator/templates/sheets/armor/Armor.hbs" },
  };
  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "itemHeader", "itemDescription", "armor"];
  }
}
