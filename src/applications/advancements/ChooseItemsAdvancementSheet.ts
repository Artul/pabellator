import { GrantItemsAdvancementSheet } from "./GrantItemsAdvancementSheet";
import { DeepPartial } from "fvtt-types/utils";
import {
  IAdvancementRenderOptions,
  IAdvancementSheetConfiguration,
} from "../abstracts/AdvancementSheet";
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;

export class ChooseItemsAdvancementSheet extends GrantItemsAdvancementSheet {
  static override DEFAULT_OPTIONS: DeepPartial<IAdvancementSheetConfiguration> =
    {
      ...super.DEFAULT_OPTIONS,
      actions: {
        ...super.DEFAULT_OPTIONS.actions,
      },
    };
  static override PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  > = {
    ...super.PARTS,
    choose: {
      template:
        "systems/pabellator/templates/dialogs/advancements/choose-items/ChooseItemsSettings.hbs",
    },
  };
  protected override _configureRenderOptions(
    options: DeepPartial<IAdvancementRenderOptions>,
  ) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "header", "choose", "items"];
  }
}
