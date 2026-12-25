import { AdvancementSheet } from "../../applications/abstracts/AdvancementSheet.js";
import { PaBellatorItem } from "../../documents/PaBellatorItem";
import { ApplicationV2Constructor } from "../../types/ApplicationV2Constructor";
import { DeepPartial } from "fvtt-types/utils";

const { NumberField, StringField, DocumentIdField } = foundry.data.fields;

interface IAdvancementDataSchema extends foundry.data.fields.DataSchema {
  id: foundry.data.fields.DocumentIdField;
  type: foundry.data.fields.StringField;
  name: foundry.data.fields.StringField;
  level: foundry.data.fields.NumberField;
}

export class AdvancementData extends foundry.abstract.DataModel<
  IAdvancementDataSchema,
  foundry.abstract.TypeDataModel<any, PaBellatorItem>
> {
  declare ["constructor"]: typeof AdvancementData;
  declare id: string;
  declare type: string;
  declare name: string;
  declare level: number;
  static type: string = "base";
  static icon: string = "";
  static sheetClass: ApplicationV2Constructor<{ advancement: AdvancementData }>;
  static defineSchema() {
    return {
      id: new DocumentIdField({ initial: () => foundry.utils.randomID() }),
      type: new StringField({
        required: true,
        blank: false,
        initial: this.type,
        choices: [this.type],
      }),
      name: new StringField({
        initial: () =>
          game.i18n?.localize(`PABELLATOR.advancements.${this.type}`) ?? "",
      }),
      level: new NumberField({
        initial: 1,
        min: 1,
        integer: true,
      }),
    };
  }
  get item(): PaBellatorItem | null {
    return this.parent?.parent ?? null;
  }
  /** Öffnet das Sheet (oder bringt es in den Vordergrund) und registriert es */
  renderSheet() {
    const appId = `advancement-sheet-${this.item?.uuid}-${this.id}`;
    // Verhindert doppelte Fenster für dasselbe Advancement
    const existing =
      Object.values(ui.windows).find((window) => window.id === appId) ??
      foundry.applications.instances.get(appId);
    if (existing) {
      // @ts-ignore
      return existing.render({ force: true });
    }
    const sheet = new this.constructor.sheetClass({
      id: appId,
      advancement: this,
    });
    sheet.render({ force: true });
    return sheet;
  }
  /** Zentrales Update direkt auf dem Eltern-Item */
  async update(
    changes: DeepPartial<this["_source"]> & Record<string, unknown>,
  ) {
    if (!this.item) {
      return;
    }
    return this.item.update(
      foundry.utils.expandObject({
        [`system.advancements.${this.id}`]: changes,
      }) as Item.UpdateData,
    );
  }
  /** Zentrales Löschen direkt auf dem Eltern-Item */
  async delete() {
    if (!this.item) {
      return;
    }
    return this.item.update({
      [`system.advancements.-=${this.id}`]: null,
    });
  }
  toTableEntries() {
    return [
      {
        level: this.level,
        id: this.id,
        icon: this.constructor.icon,
        name: this.name,
        content: this._toTableHTML(),
      },
    ];
  }
  _toTableHTML() {
    return `<div class="advancement-name">${foundry.utils.escapeHTML(this.name)}</div>`;
  }
}

// Einmalig in deiner system.js / init-Hook registrieren:
Hooks.on("updateItem", (item, changes) => {
  // Prüfen, ob sich überhaupt etwas an advancements geändert hat
  if (!changes.system?.advancements) {
    return;
  }

  // Alle offenen Advancement-Sheets durchgehen, die zu diesem Item gehören
  for (const app of foundry.applications.instances.values()) {
    if (!(app instanceof AdvancementSheet) || app.item?.uuid !== item.uuid) {
      continue;
    }

    // Aktuelle Instanz aus dem aktualisierten Item holen
    const updatedAdvancement = item.system.advancements?.[app.advancement.id];

    if (!updatedAdvancement) {
      // Das Advancement wurde gelöscht -> Sheet automatisch schließen!
      app.close();
    } else {
      // Referenz aktualisieren & Sheet neu rendern (Name, Level etc. aktualisieren sich)
      app.advancement = updatedAdvancement;
      app.render();
    }
  }
});

Hooks.on("deleteItem", (item) => {
  // Wenn das Eltern-Item (z. B. die Spezies) gelöscht wird -> alle offenen Advancement-Sheets schließen
  for (const app of foundry.applications.instances.values()) {
    if (app instanceof AdvancementSheet && app.item?.uuid === item.uuid) {
      app.close();
    }
  }
});
