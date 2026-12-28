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
  description: "document.system.description",
} as const;

export interface IOrdinaryItemSheetContext
  extends
    ItemSheetV2.RenderContext,
    IEditableMixinContext,
    IHTMLFieldsContext<typeof htmlFieldsConfig> {
  user: User.Implementation;
  isOwner: boolean;
  item: PaBellatorItem;
  config: typeof pabellator.config;
  isGM: boolean;
}
export interface IOrdinaryItemSheetConfiguration
  extends ItemSheetV2.Configuration {}
export interface IOrdinaryItemSheetRenderOptions
  extends ItemSheetV2.RenderOptions, HandlebarsApplicationMixin.RenderOptions {}

export class OrdinaryItemSheet<
  TContext extends IOrdinaryItemSheetContext = IOrdinaryItemSheetContext,
  TConfig extends IOrdinaryItemSheetConfiguration =
    IOrdinaryItemSheetConfiguration,
  TRenderOptions extends IOrdinaryItemSheetRenderOptions =
    IOrdinaryItemSheetRenderOptions,
> extends HTMLFieldsMixin(
  EditableMixin(HandlebarsApplicationMixin(ItemSheetV2)),
  htmlFieldsConfig,
)<TContext, TConfig, TRenderOptions> {
  static override DEFAULT_OPTIONS = {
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
    options: DeepPartial<TRenderOptions>,
  ) {
    super._configureRenderOptions(options);
    (options as DeepPartial<IOrdinaryItemSheetRenderOptions>).parts = [
      "editToggle",
      "itemHeader",
      "itemDescription",
    ];
  }
  protected override async _prepareContext(
    options: DeepPartial<TRenderOptions> & { isFirstRender: boolean },
  ): Promise<TContext> {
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
