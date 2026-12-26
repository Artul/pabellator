import { OrdinaryItemSheet } from "./OrdinaryItemSheet.ts";

export class WeaponSheet extends OrdinaryItemSheet {
  sheetContext = {};
  static DEFAULT_OPTIONS = {
    ...super.DEFAULT_OPTIONS,
    actions: {
      attackRoll: WeaponSheet.#onAttackRoll,
      damageRoll: WeaponSheet.#onDamageRoll,
    },
  };
  static PARTS = {
    ...super.PARTS,
    weapon: {
      template: "systems/pabellator/templates/sheets/weapon/Weapon.hbs",
    },
    properties: {
      template:
        "systems/pabellator/templates/sheets/weapon/WeaponProperties.hbs",
    },
  };
  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    options.parts = [
      "editToggle",
      "itemHeader",
      "itemDescription",
      "weapon",
      "properties",
    ];
  }
  async _prepareContext(options) {
    const baseData = await super._prepareContext(options);
    const context = {
      ...baseData,
      propertyGrid: Object.entries(CONFIG.PABELLATOR.weaponProperties).map(
        ([key]) => ({
          key,
          label: `PABELLATOR.sheets.weapon.properties.${key}`,
          active: Boolean(baseData.item.system.properties[key]?.enabled),
        }),
      ),
      attackRollOptions: {
        attribute: this.#inspectSchemaField("attackRoll.attribute").options,
        skill: this.#inspectSchemaField("attackRoll.skill").options,
      },
      damageRollOptions: {
        diceDenomination: this.#inspectSchemaField(
          "damageRoll.diceDenomination",
        ).options,
        type: this.#inspectSchemaField("damageRoll.type").options,
      },
    };
    context.activePropertyOverrides = this.#makeActivePropertyOverrides(
      context.propertyGrid,
      baseData.item.system.properties,
    );
    this.sheetContext = context;
    return context;
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onAttackRoll(event, target) {
    const choices = await this.#promptManualProperty();
    if (choices === undefined) {
      return; // Abgebrochen
    }
    await this.item.system.rollAttack(choices);
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  static async #onDamageRoll(event, target) {
    const choices = await this.#promptManualProperty();
    if (choices === undefined) {
      return; // Abgebrochen
    }
    await this.item.system.rollDamage(choices);
  }
  /**
   * Zeigt nur dann einen kurzen DialogV2, wenn die Waffe aktive "manual"-Properties besitzt.
   * Gibt ein Array der gewählten Keys zurück (oder null bei Abbruch).
   */
  async #promptManualProperty() {
    const manualKeys = Object.keys(this.document.system.properties).filter(
      (key) =>
        CONFIG.PABELLATOR.weaponProperties[key]?.mode === "manual" &&
        this.document.system.properties[key]?.enabled,
    );

    if (manualKeys.length === 0) {
      return null;
    }

    const optionsHtml = [
      `<label style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.4rem;">
      <input type="radio" name="manualProp" value="" checked />
      <span>${game.i18n.localize("Standard")}</span>
    </label>`,
      ...manualKeys.map(
        (key) => `
      <label style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.4rem;">
        <input type="radio" name="manualProp" value="${key}" />
        <span>${game.i18n.localize(`PABELLATOR.sheets.weapon.properties.${key}`)}</span>
      </label>
    `,
      ),
    ].join("");

    return foundry.applications.api.DialogV2.prompt({
      window: { title: this.document.name },
      content: `<form>${optionsHtml}</form>`,
      ok: {
        label: game.i18n.localize("PABELLATOR.Roll"),
        callback: (event, button) =>
          button.form.querySelector('input[name="manualProp"]:checked')
            ?.value || null,
      },
      rejectClose: false,
    });
  }

  /**
   * Liest Feld-Typ, Select-Optionen und Layout-Hinweise direkt aus dem Foundry DataSchema.
   */
  #inspectSchemaField(path) {
    const field = this.document.system.schema.getField(path);
    if (!field) {
      return { isSelect: false, isNumber: false, options: null };
    }
    // 1. Hat das SchemaField 'choices'? -> Automatisch ein <select> mit leerer "—"-Option!
    if (field.choices) {
      const rawChoices =
        typeof field.choices === "function" ? field.choices() : field.choices;
      const options = Array.isArray(rawChoices)
        ? { ...Object.fromEntries(rawChoices.map((c) => [c, String(c)])) }
        : { ...rawChoices };
      return {
        isSelect: true,
        isNumber: field instanceof foundry.data.fields.NumberField,
        options,
        localizeOptions: true,
      };
    }
    // 2. Ist es ein NumberField ohne choices? -> <input type="number">
    if (field instanceof foundry.data.fields.NumberField) {
      return { isSelect: false, isNumber: true, options: null };
    }
    // 3. Alles andere (StringField, FormulaField, etc.) -> <input type="text">
    return { isSelect: false, isNumber: false, options: null };
  }
  #makeActivePropertyOverrides(propertyGrid, currentProperties) {
    return propertyGrid
      .filter(
        (property) =>
          property.active &&
          CONFIG.PABELLATOR.weaponProperties[property.key]?.overrides?.length >
            0,
      )
      .map((property) => {
        const allowedPaths =
          CONFIG.PABELLATOR.weaponProperties[property.key].overrides;
        const savedValues = currentProperties[property.key].overrides ?? {};
        const groupsMap = new Map();
        for (const path of allowedPaths) {
          const segments = path.split(".");
          const groupKey = segments.length > 1 ? segments[0] : "general";
          if (!groupsMap.has(groupKey)) {
            groupsMap.set(groupKey, {
              key: groupKey,
              label: `PABELLATOR.sheets.weapon.${groupKey}Title`,
              fields: [],
            });
          }
          const schemaInfo = this.#inspectSchemaField(path);
          if (schemaInfo.options) {
            schemaInfo.options[""] = "";
          }
          const group = groupsMap.get(groupKey);
          const fieldData = {
            path,
            ...schemaInfo,
            placeholder: `PABELLATOR.sheets.weapon.${path}`,
            value: foundry.utils.getProperty(savedValues, path) ?? "",
          };
          group.fields.push(fieldData);
        }
        return {
          key: property.key,
          label: property.label,
          groups: Array.from(groupsMap.values()),
        };
      });
  }
}
