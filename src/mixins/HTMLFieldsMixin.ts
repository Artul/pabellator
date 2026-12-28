import ApplicationV2 = foundry.applications.api.ApplicationV2;
import DocumentSheetV2 = foundry.applications.api.DocumentSheetV2;
import ItemSheetV2 = foundry.applications.sheets.ItemSheetV2;
import ActorSheetV2 = foundry.applications.sheets.ActorSheetV2;
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;
import {
  IEditableMixinContext,
  EditableSheetConstructor,
} from "./EditableMixin";
import { BaseContext, BaseRenderOptions } from "../types/AppTypes";

// Konfiguration: Mapping von Feldname -> Pfad im Document (z. B. { description: "system.description" })
export type HTMLFieldsConfig = Record<string, string>;

// Generischer Context, der dynamisch aus den Keys der Config abgeleitet wird
export interface IHTMLFieldsContext<TFields extends HTMLFieldsConfig> {
  isEditingFields: Record<keyof TFields, boolean>;
  enrichedFields: Record<keyof TFields, string>;
}

export declare class HTMLFieldsItemSheet<
  TContext extends ItemSheetV2.RenderContext &
    IEditableMixinContext &
    IHTMLFieldsContext<any> = ItemSheetV2.RenderContext &
    IEditableMixinContext &
    IHTMLFieldsContext<any>,
  TConfig extends ItemSheetV2.Configuration = ItemSheetV2.Configuration,
  TRenderOptions extends ItemSheetV2.RenderOptions = ItemSheetV2.RenderOptions,
> extends ItemSheetV2<TContext, TConfig, TRenderOptions> {
  static override DEFAULT_OPTIONS: ApplicationV2.DefaultOptions<any>;
  static PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  >;
}

export declare class HTMLFieldsActorSheet<
  TContext extends ActorSheetV2.RenderContext &
    IEditableMixinContext &
    IHTMLFieldsContext<any> = ActorSheetV2.RenderContext &
    IEditableMixinContext &
    IHTMLFieldsContext<any>,
  TConfig extends ActorSheetV2.Configuration = ActorSheetV2.Configuration,
  TRenderOptions extends ActorSheetV2.RenderOptions =
    ActorSheetV2.RenderOptions,
> extends ActorSheetV2<TContext, TConfig, TRenderOptions> {
  static override DEFAULT_OPTIONS: ApplicationV2.DefaultOptions<any>;
  static PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  >;
}

export declare class HTMLFieldsDocumentSheet<
  TContext extends DocumentSheetV2.RenderContext<any> &
    IEditableMixinContext &
    IHTMLFieldsContext<any> = DocumentSheetV2.RenderContext<any> &
    IEditableMixinContext &
    IHTMLFieldsContext<any>,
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
}

export declare class HTMLFieldsApplication<
  TContext extends IEditableMixinContext & IHTMLFieldsContext<any> =
    IEditableMixinContext & IHTMLFieldsContext<any>,
  TConfig extends ApplicationV2.Configuration = ApplicationV2.Configuration,
  TRenderOptions extends ApplicationV2.RenderOptions =
    ApplicationV2.RenderOptions,
> extends ApplicationV2<TContext, TConfig, TRenderOptions> {
  static override DEFAULT_OPTIONS: ApplicationV2.DefaultOptions<any>;
  static PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  >;
}

/**
 * Mixin für HTML/ProseMirror-Felder mit eigenem Edit-Toggle pro Feld.
 * Setzt EditableMixin voraus.
 */
export function HTMLFieldsMixin<
  TBase extends new (...args: any[]) => ItemSheetV2<any, any, any>,
  TFields extends HTMLFieldsConfig,
>(Base: TBase, fieldsConfig: TFields): typeof HTMLFieldsItemSheet;
export function HTMLFieldsMixin<
  TBase extends new (...args: any[]) => ActorSheetV2<any, any, any>,
  TFields extends HTMLFieldsConfig,
>(Base: TBase, fieldsConfig: TFields): typeof HTMLFieldsActorSheet;
export function HTMLFieldsMixin<
  TBase extends new (...args: any[]) => DocumentSheetV2<any, any, any, any>,
  TFields extends HTMLFieldsConfig,
>(Base: TBase, fieldsConfig: TFields): typeof HTMLFieldsDocumentSheet;
export function HTMLFieldsMixin<
  TBase extends EditableSheetConstructor,
  TFields extends HTMLFieldsConfig,
>(Base: TBase, fieldsConfig: TFields): typeof HTMLFieldsApplication;

export function HTMLFieldsMixin<
  TBase extends EditableSheetConstructor,
  TFields extends HTMLFieldsConfig,
>(Base: TBase, fieldsConfig: TFields) {
  class HTMLFieldsSheet extends Base {
    #editingFields: Record<string, boolean> = Object.fromEntries(
      Object.keys(fieldsConfig).map((key) => [key, false]),
    );

    static override DEFAULT_OPTIONS = foundry.utils.mergeObject(
      Base.DEFAULT_OPTIONS ?? {},
      {
        actions: {
          editHTMLField: HTMLFieldsSheet.onEditHTMLField,
        },
      },
      { inplace: false },
    );

    /**
     * Action-Handler zum Aktivieren des Edit-Modus für ein einzelnes HTML-Feld.
     * Erwartet am Button/Element z. B.: data-action="editHTMLField" data-field="description"
     */
    private static async onEditHTMLField(
      this: HTMLFieldsSheet,
      _event: PointerEvent,
      target: HTMLElement,
    ): Promise<void> {
      const fieldKey = target.dataset.field;
      if (!fieldKey || !(fieldKey in fieldsConfig)) return;

      this.#editingFields[fieldKey] = true;
      await this.render();
    }

    protected override async _prepareContext(
      options: BaseRenderOptions<TBase>,
    ): Promise<BaseContext<TBase> & IHTMLFieldsContext<TFields>> {
      const baseContext = (await super._prepareContext(
        options,
      )) as BaseContext<TBase> & IEditableMixinContext;

      const isEditingFields = {} as Record<keyof TFields, boolean>;
      const enrichedFields = {} as Record<keyof TFields, string>;

      // Optionales Document für secrets & relativeTo auslesen, falls es ein DocumentSheet ist
      const document =
        "document" in this && this.document instanceof foundry.abstract.Document
          ? (this.document as foundry.abstract.Document.Any & {
              isOwner?: boolean;
            })
          : undefined;

      for (const [key, propertyPath] of Object.entries(fieldsConfig) as [
        keyof TFields,
        string,
      ][]) {
        // Nur editierbar, wenn das übergeordnete EditableMixin im Edit-Modus ist
        const currentFieldState = Boolean(this.#editingFields[key as string]);
        const effectiveEditState = baseContext.isEditing
          ? currentFieldState
          : false;

        // Internen Zustand synchron halten, falls globaler Edit-Modus verlassen wurde
        this.#editingFields[key as string] = effectiveEditState;
        isEditingFields[key] = effectiveEditState;

        // Rohtext über den Pfad aus dem Document auslesen und enrichen
        const rawValue = foundry.utils.getProperty(this, propertyPath);
        const textToEnrich = typeof rawValue === "string" ? rawValue : "";

        enrichedFields[key] =
          await foundry.applications.ux.TextEditor.implementation.enrichHTML(
            textToEnrich,
            {
              secrets: Boolean(document?.isOwner || game.user?.isGM),
              relativeTo: document,
            },
          );
      }

      return {
        ...baseContext,
        isEditingFields,
        enrichedFields,
      };
    }

    protected _prepareSubmitData(
      event: SubmitEvent,
      form: HTMLFormElement,
      formData: foundry.applications.ux.FormDataExtended,
      updateData?: Record<string, unknown>,
    ): Record<string, unknown> {
      const baseProto = Base.prototype as {
        _prepareSubmitData?: (
          event: SubmitEvent,
          form: HTMLFormElement,
          formData: foundry.applications.ux.FormDataExtended,
          updateData?: Record<string, unknown>,
        ) => Record<string, unknown>;
      };

      const submitData = baseProto._prepareSubmitData
        ? baseProto._prepareSubmitData.call(
            this,
            event,
            form,
            formData,
            updateData,
          )
        : (foundry.utils.expandObject(formData.object) as Record<
            string,
            unknown
          >);

      const target = event.target as HTMLElement | null;
      if (target?.tagName.toLowerCase() !== "prose-mirror") {
        return submitData;
      }
      const proseMirror = target as HTMLElement & { name?: string };
      const fieldName = proseMirror.getAttribute("name") ?? proseMirror.name;
      if (!fieldName) {
        return submitData;
      }
      // Passenden Key in fieldsConfig anhand des Pfads (z. B. "system.description") finden
      const matchedEntry = Object.entries(fieldsConfig).find(
        ([, path]) => path === fieldName || path === `document.${fieldName}`,
      );
      if (matchedEntry) {
        this.#editingFields[matchedEntry[0]] = false;
      }
      return submitData;
    }
  }
  return HTMLFieldsSheet;
}
