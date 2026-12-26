import ApplicationV2 = foundry.applications.api.ApplicationV2;
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;
import { BaseContext, BaseRenderOptions } from "../types/AppTypes";

export interface IEditableMixinContext {
  isEditing: boolean;
  previousIsEditing: boolean;
}

// Verwendet ApplicationV2.DefaultOptions (mit DeepPartial), passend zu ItemSheetV2 / ActorSheetV2
type HandlebarsAppConstructor = (new (
  ...args: any[]
) => ApplicationV2<any, any, any>) & {
  DEFAULT_OPTIONS?: ApplicationV2.DefaultOptions<any>;
  PARTS?: Record<string, HandlebarsApplicationMixin.HandlebarsTemplatePart>;
};
export type EditableSheetConstructor = ReturnType<typeof EditableMixin>;
/**
 * Mixin, das einem ApplicationV2-Sheet (Actor/Item) einen Edit-Toggle-Modus hinzufügt
 * und alle bestehenden Context-, Options-, PARTS- und DEFAULT_OPTIONS-Typen durchreicht.
 */
export function EditableMixin<TBase extends HandlebarsAppConstructor>(
  Base: TBase,
) {
  return class EditableSheet extends Base {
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
      const context = (await super._prepareContext(
        options,
      )) as BaseContext<TBase>;
      return {
        ...context,
        isEditing: context.editable ? this.#isEditing : false,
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
  };
}
