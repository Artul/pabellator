import { AdvancementData } from "../../data-models/advancements/AdvancementData";
import ApplicationV2 = foundry.applications.api.ApplicationV2;
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;
import { DeepPartial } from "fvtt-types/utils";

export interface IAdvancementSheetConfiguration
  extends ApplicationV2.Configuration {
  advancement: AdvancementData;
}
export interface IAdvancementSheetContext extends ApplicationV2.RenderContext {
  isOwner: boolean;
  isGM: boolean;
  editable: boolean;
  isEditing: boolean;
  previousIsEditing: boolean;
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
> extends HandlebarsApplicationMixin(ApplicationV2)<
  TContext,
  TConfig,
  TRenderOptions
> {
  private isEditing = false;
  private previousIsEditing = false;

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
      actions: {
        toggleEditing: AdvancementSheet.onToggleEditing,
      },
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
    options: DeepPartial<IAdvancementRenderOptions>,
  ) {
    super._configureRenderOptions(options);
    options.parts = ["editToggle", "header"];
  }
  protected override async _prepareContext(
    options: DeepPartial<TRenderOptions>,
  ): Promise<TContext> {
    const editable = game.user
      ? (this.item?.canUserModify(game.user, "update") ?? false)
      : false;
    return {
      isOwner: this.item?.isOwner ?? false,
      isGM: game.user?.isGM ?? false,
      editable,
      isEditing: editable ? this.isEditing : false,
      previousIsEditing: this.previousIsEditing,
      config: CONFIG.PABELLATOR,
      advancement: this._advancement,
    } as unknown as TContext;
  }
  protected override async _onRender(
    context: DeepPartial<TContext>,
    options: DeepPartial<TRenderOptions>,
  ) {
    await super._onRender(context, options);
    const toggle = this.element.querySelector<HTMLElement>(".edit-toggle");
    if (toggle) {
      toggle.dataset.editing = String(context.isEditing);
    }
  }
  protected override async _postRender(
    context: DeepPartial<TContext>,
    options: DeepPartial<TRenderOptions>,
  ) {
    super._postRender(context, options);
    this.previousIsEditing = this.isEditing;
  }
  private static async onSubmit(
    this: AdvancementSheet,
    event: SubmitEvent | Event,
    form: HTMLFormElement,
    formData: foundry.applications.ux.FormDataExtended,
  ) {
    await this._advancement.update(formData.object);
  }
  private static async onToggleEditing(
    this: AdvancementSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    this.isEditing = !this.isEditing;
    await this.render();
  }
}
