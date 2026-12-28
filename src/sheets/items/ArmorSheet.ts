import {
  IOrdinaryItemSheetConfiguration,
  IOrdinaryItemSheetContext,
  IOrdinaryItemSheetRenderOptions,
  OrdinaryItemSheet,
} from "./OrdinaryItemSheet";
import { DeepPartial } from "fvtt-types/utils";
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;

interface IArmorSheetContext extends IOrdinaryItemSheetContext {}
interface IArmorSheetConfiguration extends IOrdinaryItemSheetConfiguration {}
interface IArmorSheetRenderOptions extends IOrdinaryItemSheetRenderOptions {}

export class ArmorSheet<
  TContext extends IArmorSheetContext = IArmorSheetContext,
  TConfig extends IArmorSheetConfiguration = IArmorSheetConfiguration,
  TRenderOptions extends IArmorSheetRenderOptions = IArmorSheetRenderOptions,
> extends OrdinaryItemSheet<TContext, TConfig, TRenderOptions> {
  static PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  > = {
    ...super.PARTS,
    armor: { template: "systems/pabellator/templates/sheets/armor/Armor.hbs" },
  };
  protected override _configureRenderOptions(
    options: DeepPartial<TRenderOptions>,
  ) {
    super._configureRenderOptions(options);
    (options as DeepPartial<IArmorSheetRenderOptions>).parts = [
      "editToggle",
      "itemHeader",
      "itemDescription",
      "armor",
    ];
  }
}
