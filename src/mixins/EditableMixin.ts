import ApplicationV2 = foundry.applications.api.ApplicationV2;
import DocumentSheetV2 = foundry.applications.api.DocumentSheetV2;
import ItemSheetV2 = foundry.applications.sheets.ItemSheetV2;
import ActorSheetV2 = foundry.applications.sheets.ActorSheetV2;
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;
import { BaseContext, BaseRenderOptions } from "../types/AppTypes";

export interface IEditableMixinContext {
  editable: boolean;
  isEditing: boolean;
  previousIsEditing: boolean;
}

type HandlebarsAppConstructor = (new (
  ...args: any[]
) => ApplicationV2<any, any, any>) & {
  DEFAULT_OPTIONS?: ApplicationV2.DefaultOptions<any>;
  PARTS?: Record<string, HandlebarsApplicationMixin.HandlebarsTemplatePart>;
};

export declare class EditableItemSheet<
  TContext extends ItemSheetV2.RenderContext & IEditableMixinContext =
    ItemSheetV2.RenderContext & IEditableMixinContext,
  TConfig extends ItemSheetV2.Configuration = ItemSheetV2.Configuration,
  TRenderOptions extends ItemSheetV2.RenderOptions = ItemSheetV2.RenderOptions,
> extends ItemSheetV2<TContext, TConfig, TRenderOptions> {
  static override DEFAULT_OPTIONS: ApplicationV2.DefaultOptions<any>;
  static PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  >;
  protected _resolveEditable(
    baseContext: TContext & { editable?: boolean },
    options: TRenderOptions,
  ): Promise<boolean>;
}

export declare class EditableActorSheet<
  TContext extends ActorSheetV2.RenderContext & IEditableMixinContext =
    ActorSheetV2.RenderContext & IEditableMixinContext,
  TConfig extends ActorSheetV2.Configuration = ActorSheetV2.Configuration,
  TRenderOptions extends ActorSheetV2.RenderOptions =
    ActorSheetV2.RenderOptions,
> extends ActorSheetV2<TContext, TConfig, TRenderOptions> {
  static override DEFAULT_OPTIONS: ApplicationV2.DefaultOptions<any>;
  static PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  >;
  protected _resolveEditable(
    baseContext: TContext & { editable?: boolean },
    options: TRenderOptions,
  ): Promise<boolean>;
}

export declare class EditableDocumentSheet<
  TContext extends DocumentSheetV2.RenderContext<any> & IEditableMixinContext =
    DocumentSheetV2.RenderContext<any> & IEditableMixinContext,
  TConfig extends DocumentSheetV2.Configuration<any> =
    DocumentSheetV2.Configuration<any>,
  TRenderOptions extends DocumentSheetV2.RenderOptions =
    DocumentSheetV2.RenderOptions,
> extends DocumentSheetV2<any, TContext, TConfig, TRenderOptions> {
  static override DEFAULT_OPTIONS: ApplicationV2.DefaultOptions<any>;
  static PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  >;
  protected _resolveEditable(
    baseContext: TContext & { editable?: boolean },
    options: TRenderOptions,
  ): Promise<boolean>;
}

export declare class EditableApplication<
  TContext extends IEditableMixinContext = IEditableMixinContext,
  TConfig extends ApplicationV2.Configuration = ApplicationV2.Configuration,
  TRenderOptions extends ApplicationV2.RenderOptions =
    ApplicationV2.RenderOptions,
> extends ApplicationV2<TContext, TConfig, TRenderOptions> {
  static override DEFAULT_OPTIONS: ApplicationV2.DefaultOptions<any>;
  static PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  >;
  protected _resolveEditable(
    baseContext: TContext & { editable?: boolean },
    options: TRenderOptions,
  ): Promise<boolean>;
}

export type EditableSheetConstructor = (new (
  ...args: any[]
) => ApplicationV2<IEditableMixinContext, any, any>) & {
  DEFAULT_OPTIONS?: ApplicationV2.DefaultOptions<any>;
  PARTS?: Record<string, HandlebarsApplicationMixin.HandlebarsTemplatePart>;
};

/**
 * Callback-Typ, um zu ermitteln, ob das Sheet grundsätzlich editierbar (`editable`) ist.
 * `this` ist voll auf die Instanz der Basisklasse (z. B. ItemSheetV2) typisiert.
 */
type EditableResolver<TBase extends HandlebarsAppConstructor> = (
  this: InstanceType<TBase>,
  context: BaseContext<TBase>,
  options: BaseRenderOptions<TBase>,
) => boolean;

/**
 * Mixin, das einem ApplicationV2-Sheet (Actor/Item) einen Edit-Toggle-Modus hinzufügt
 * und alle bestehenden Context-, Options-, PARTS- und DEFAULT_OPTIONS-Typen durchreicht.
 */
export function EditableMixin<
  TBase extends new (...args: any[]) => ItemSheetV2<any, any, any>,
>(Base: TBase): typeof EditableItemSheet;
export function EditableMixin<
  TBase extends new (...args: any[]) => ActorSheetV2<any, any, any>,
>(Base: TBase): typeof EditableActorSheet;
export function EditableMixin<
  TBase extends new (...args: any[]) => DocumentSheetV2<any, any, any, any>,
>(Base: TBase): typeof EditableDocumentSheet;
export function EditableMixin<TBase extends HandlebarsAppConstructor>(
  Base: TBase,
): typeof EditableApplication;

export function EditableMixin<TBase extends HandlebarsAppConstructor>(
  Base: TBase,
) {
  class EditableSheet extends Base {
    #isEditing = false;
    #previousIsEditing = false;

    static override DEFAULT_OPTIONS = foundry.utils.mergeObject(
      Base.DEFAULT_OPTIONS ?? {},
      {
        actions: {
          toggleEditing: EditableSheet.#onToggleEditing,
        },
      },
      { inplace: false },
    );

    static override PARTS: Record<
      string,
      HandlebarsApplicationMixin.HandlebarsTemplatePart
    > = {
      ...(Base.PARTS ?? {}),
      editToggle: {
        template: "systems/pabellator/templates/components/EditToggle.hbs",
      },
    } satisfies Record<
      string,
      HandlebarsApplicationMixin.HandlebarsTemplatePart
    >;

    static async #onToggleEditing(
      this: EditableSheet,
      _event: PointerEvent,
      _target: HTMLElement,
    ): Promise<void> {
      this.#isEditing = !this.#isEditing;
      await this.render();
    }

    protected override async _prepareContext(
      options: BaseRenderOptions<TBase>,
    ): Promise<BaseContext<TBase> & IEditableMixinContext> {
      const baseContext = (await super._prepareContext(
        options,
      )) as BaseContext<TBase>;
      const editable = await this._resolveEditable(baseContext, options);
      return {
        ...baseContext,
        editable,
        isEditing: editable ? this.#isEditing : false,
        previousIsEditing: this.#previousIsEditing,
      };
    }

    protected override async _onRender(
      context: BaseContext<TBase> & IEditableMixinContext,
      options: BaseRenderOptions<TBase>,
    ): Promise<void> {
      await super._onRender(context, options);

      const toggleElement = this.element.querySelector<HTMLElement>(
        '[data-action="toggleEditing"]',
      );
      if (toggleElement) {
        toggleElement.dataset.editing = String(context.isEditing);
      }
    }

    protected override async _postRender(
      context: BaseContext<TBase> & IEditableMixinContext,
      options: BaseRenderOptions<TBase>,
    ): Promise<void> {
      await super._postRender(context, options);
      this.#previousIsEditing = this.#isEditing;
    }

    protected async _resolveEditable(
      baseContext: BaseContext<TBase> & { editable?: boolean },
      options: BaseRenderOptions<TBase>,
    ): Promise<boolean> {
      return Boolean(baseContext.editable);
    }
  }
  return EditableSheet;
}
