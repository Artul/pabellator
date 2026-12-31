import { AdvancementData } from "../../data-models/advancements/AdvancementData";
import ApplicationV2 = foundry.applications.api.ApplicationV2;
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;
import { DeepPartial } from "fvtt-types/utils";
import {
  EditableMixin,
  IEditableMixinContext,
} from "../../mixins/EditableMixin";

export interface IAdvancementSheetConfiguration
  extends ApplicationV2.Configuration {
  advancement: AdvancementData;
}
export interface IAdvancementSheetContext
  extends ApplicationV2.RenderContext, IEditableMixinContext {
  isOwner: boolean;
  isGM: boolean;
  editable: boolean;
  config: typeof pabellator.config;
  advancement: AdvancementData;
}
export interface IAdvancementRenderOptions
  extends
    ApplicationV2.RenderOptions,
    HandlebarsApplicationMixin.RenderOptions {}
export class AdvancementSheet<
  TAdvancement extends AdvancementData = AdvancementData,
  TContext extends IAdvancementSheetContext = IAdvancementSheetContext,
  TConfig extends IAdvancementSheetConfiguration & {
    advancement: TAdvancement;
  } = IAdvancementSheetConfiguration & { advancement: TAdvancement },
  TRenderOptions extends IAdvancementRenderOptions = IAdvancementRenderOptions,
> extends EditableMixin(HandlebarsApplicationMixin(ApplicationV2))<
  TContext,
  TConfig,
  TRenderOptions
> {
  private _advancement: TAdvancement;
  public constructor(options: DeepPartial<TConfig>) {
    super(options);
    this._advancement = options.advancement as TAdvancement;
  }
  get advancement(): TAdvancement {
    return this._advancement;
  }
  set advancement(value: TAdvancement) {
    this._advancement = value;
  }
  public get item() {
    return this._advancement.item;
  }

  // Fenstertitel aktualisiert sich bei Umbenennung im Spezies-Sheet automatisch!
  public get title(): string {
    return `${this.item?.name}: ${this._advancement.name}`;
  }

  static override DEFAULT_OPTIONS: DeepPartial<IAdvancementSheetConfiguration> =
    {
      tag: "form",
      form: {
        handler: AdvancementSheet.onSubmit,
        submitOnChange: true,
        closeOnSubmit: false,
      },
      actions: {},
      position: {
        width: 600,
      },
      window: {
        resizable: true,
      },
    };
  static override PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  > = {
    editToggle: {
      template: "systems/pabellator/templates/components/EditToggle.hbs",
    },
    header: {
      template:
        "systems/pabellator/templates/dialogs/advancements/AdvancementHeader.hbs",
    },
  };
  protected override _configureRenderOptions(
    options: DeepPartial<TRenderOptions>,
  ) {
    super._configureRenderOptions(options);
    (options as DeepPartial<IAdvancementRenderOptions>).parts = [
      "editToggle",
      "header",
    ];
  }
  protected override async _prepareContext(
    options: DeepPartial<TRenderOptions> & { isFirstRender: boolean },
  ): Promise<TContext> {
    const baseData = await super._prepareContext(options);
    return {
      ...baseData,
      isOwner: this.item?.isOwner ?? false,
      isGM: game.user?.isGM ?? false,
      config: CONFIG.PABELLATOR,
      advancement: this._advancement,
    } as unknown as TContext;
  }

  private static async onSubmit(
    this: AdvancementSheet,
    event: SubmitEvent | Event,
    form: HTMLFormElement,
    formData: foundry.applications.ux.FormDataExtended,
  ) {
    await this._advancement.update(formData.object);
  }

  protected override async _resolveEditable(
    context: TContext & { editable?: boolean },
    options: TRenderOptions,
  ): Promise<boolean> {
    return game.user
      ? (this.item?.canUserModify(game.user, "update") ?? false)
      : false;
  }
}
