import DocumentSheetV2 = foundry.applications.api.DocumentSheetV2;
import {
  EditableSheetConstructor,
  IEditableMixinContext,
} from "./EditableMixin";
import { BaseContext, BaseRenderOptions } from "../types/AppTypes";

// Konfiguration: Mapping von Feldname -> Pfad im Document (z. B. { description: "system.description" })
export type HTMLFieldsConfig = Record<string, string>;

// Generischer Context, der dynamisch aus den Keys der Config abgeleitet wird
export interface IHTMLFieldsContext<TFields extends HTMLFieldsConfig> {
  isEditingFields: Record<keyof TFields, boolean>;
  enrichedFields: Record<keyof TFields, string>;
}

// Voraussetzung: Eine DocumentSheetV2-Klasse (wegen this.document & _prepareSubmitData),
// auf die bereits EditableMixin angewendet wurde.
type EditableDocumentSheetConstructor = EditableSheetConstructor &
  (new (...args: any[]) => DocumentSheetV2<any, any, any>);

/**
 * Mixin für HTML/ProseMirror-Felder mit eigenem Edit-Toggle pro Feld.
 * Setzt EditableMixin voraus.
 */
export function HTMLFieldsMixin<
  TBase extends EditableDocumentSheetConstructor,
  TFields extends HTMLFieldsConfig,
>(Base: TBase, fieldsConfig: TFields) {
  return class HTMLFieldsSheet extends Base {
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
        const rawValue = foundry.utils.getProperty(this.document, propertyPath);
        const textToEnrich = typeof rawValue === "string" ? rawValue : "";

        enrichedFields[key] =
          await foundry.applications.ux.TextEditor.implementation.enrichHTML(
            textToEnrich,
            {
              secrets: this.document.isOwner,
              relativeTo: this.document,
            },
          );
      }

      return {
        ...baseContext,
        isEditingFields,
        enrichedFields,
      };
    }

    protected override _prepareSubmitData(
      event: SubmitEvent,
      form: HTMLFormElement,
      formData: foundry.applications.ux.FormDataExtended,
      updateData?: Record<string, unknown>,
    ): Record<string, unknown> {
      const submitData = super._prepareSubmitData(
        event,
        form,
        formData,
        updateData,
      );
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
        ([, path]) => path === fieldName,
      );
      if (matchedEntry) {
        this.#editingFields[matchedEntry[0]] = false;
      }
      return submitData;
    }
  };
}
