import ItemSheetV2 = foundry.applications.sheets.ItemSheetV2;
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;
import {
  EditableMixin,
  IEditableMixinContext,
} from "../../mixins/EditableMixin";
import { DeepPartial } from "fvtt-types/utils";
import { PaBellatorItem } from "../../documents/PaBellatorItem";
import {
  HTMLFieldsMixin,
  IHTMLFieldsContext,
} from "../../mixins/HTMLFieldsMixin";

const htmlFieldsConfig = {
  description: "system.description",
};

interface IOrdinaryItemSheetContext
  extends
    ItemSheetV2.RenderContext,
    IEditableMixinContext,
    IHTMLFieldsContext<typeof htmlFieldsConfig> {
  isOwner: boolean;
  item: PaBellatorItem;
  config: typeof pabellator.config;
  isGM: boolean;
}
interface IOrdinaryItemSheetConfiguration extends ItemSheetV2.Configuration {}
interface IOrdinaryItemSheetRenderOptions
  extends ItemSheetV2.RenderOptions, HandlebarsApplicationMixin.RenderOptions {}

export class OrdinaryItemSheet extends HTMLFieldsMixin(
  EditableMixin(
    HandlebarsApplicationMixin(
      ItemSheetV2<
        IOrdinaryItemSheetContext,
        IOrdinaryItemSheetConfiguration,
        IOrdinaryItemSheetRenderOptions
      >,
    ),
  ),
  htmlFieldsConfig,
) {
  static override DEFAULT_OPTIONS = {
    ...super.DEFAULT_OPTIONS,
    tag: "form",
    classes: [],
    form: {
      submitOnChange: true,
      closeOnSubmit: false,
    },
    position: {
      width: 600,
    },
    window: {
      resizable: false,
    },
  };
  static override PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  > = {
    ...super.PARTS,
    itemHeader: {
      template: "systems/pabellator/templates/sheets/item/ItemHeader.hbs",
    },
    itemDescription: {
      template: "systems/pabellator/templates/sheets/item/ItemDescription.hbs",
    },
  };
  public override get title() {
    return this.item.name;
  }
  protected override _configureRenderOptions(
    options: DeepPartial<IOrdinaryItemSheetRenderOptions>,
  ) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "itemHeader", "itemDescription"];
  }
  protected override async _prepareContext(
    options: IOrdinaryItemSheetRenderOptions,
  ): Promise<IOrdinaryItemSheetContext> {
    const baseData = await super._prepareContext(options);
    return {
      ...baseData,
      isOwner: baseData.document.isOwner,
      editable: baseData.editable,
      item: baseData.document,
      config: CONFIG.PABELLATOR,
      isGM: baseData.user.isGM,
    };
  }
}
