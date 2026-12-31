import {
  IOrdinaryItemSheetConfiguration,
  IOrdinaryItemSheetContext,
  IOrdinaryItemSheetRenderOptions,
  OrdinaryItemSheet,
} from "./OrdinaryItemSheet";
import { DeepPartial } from "fvtt-types/utils";
import { InspectSchemaField } from "../../utils/InspectSchemaField";
import { WeaponDataModel } from "../../data-models/WeaponDataModel";

interface IPropertySelections {
  key: string;
  label: string;
  active: boolean;
}
interface IWeaponSheetContext extends IOrdinaryItemSheetContext {
  propertyGrid: Array<IPropertySelections>;
  attackRollOptions: {
    attribute: Record<string, string> | null;
    skill: Record<string, string> | null;
  };
  damageRollOptions: {
    diceDenomination: Record<string, string> | null;
    type: Record<string, string> | null;
  };
  activePropertyOverrides: Array<{
    key: string;
    label: string;
    groups: Array<{
      key: string;
      label: string;
      fields: Array<{ key: string; label: string; value: unknown }>;
    }>;
  }>;
}
interface IWeaponSheetConfiguration extends IOrdinaryItemSheetConfiguration {}
interface IWeaponSheetRenderOptions extends IOrdinaryItemSheetRenderOptions {}

export class WeaponSheet<
  TContext extends IWeaponSheetContext = IWeaponSheetContext,
  TConfig extends IWeaponSheetConfiguration = IWeaponSheetConfiguration,
  TRenderOptions extends IWeaponSheetRenderOptions = IWeaponSheetRenderOptions,
> extends OrdinaryItemSheet<TContext, TConfig, TRenderOptions> {
  static override DEFAULT_OPTIONS = {
    ...super.DEFAULT_OPTIONS,
    actions: {
      attackRoll: WeaponSheet.onAttackRoll,
      damageRoll: WeaponSheet.onDamageRoll,
    },
  };
  static override PARTS = {
    ...super.PARTS,
    weapon: {
      template: "systems/pabellator/templates/sheets/weapon/Weapon.hbs",
    },
    properties: {
      template:
        "systems/pabellator/templates/sheets/weapon/WeaponProperties.hbs",
    },
  };
  protected override _configureRenderOptions(
    options: DeepPartial<TRenderOptions>,
  ) {
    super._configureRenderOptions(options);
    (options as DeepPartial<IWeaponSheetRenderOptions>).parts = [
      "editToggle",
      "itemHeader",
      "itemDescription",
      "weapon",
      "properties",
    ];
  }
  protected override async _prepareContext(
    options: DeepPartial<TRenderOptions> & { isFirstRender: boolean },
  ): Promise<TContext> {
    const baseData = await super._prepareContext(options);
    const context = {
      ...baseData,
      propertyGrid: Object.entries(pabellator.config.weaponProperties).map(
        ([key]) => ({
          key,
          label: `PABELLATOR.sheets.weapon.properties.${key}`,
          active: Boolean(baseData.item.system.properties[key]?.enabled),
        }),
      ),
      attackRollOptions: {
        attribute: InspectSchemaField(this.document, "attackRoll.attribute")
          .options,
        skill: InspectSchemaField(this.document, "attackRoll.skill").options,
      },
      damageRollOptions: {
        diceDenomination: InspectSchemaField(
          this.document,
          "damageRoll.diceDenomination",
        ).options,
        type: InspectSchemaField(this.document, "damageRoll.type").options,
      },
    };
    context.activePropertyOverrides = this.makeActivePropertyOverrides(
      context.propertyGrid,
      baseData.item.system.properties,
    );
    return context;
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  private static async onAttackRoll(
    this: WeaponSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    const choices = await this.promptManualProperty();
    if (choices == undefined) {
      return; // Abgebrochen
    }
    await this.item.system.rollAttack(choices);
  }
  /**
   * @param {PointerEvent} event   The originating click event
   * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
   */
  private static async onDamageRoll(
    this: WeaponSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    const choices = await this.promptManualProperty();
    if (choices == undefined) {
      return; // Abgebrochen
    }
    await this.item.system.rollDamage(choices);
  }
  /**
   * Zeigt nur dann einen kurzen DialogV2, wenn die Waffe aktive "manual"-Properties besitzt.
   * Gibt ein Array der gewählten Keys zurück (oder null bei Abbruch).
   */
  private async promptManualProperty(): Promise<Array<string>> {
    const manualKeys = Object.keys(this.document.system.properties).filter(
      (key) =>
        pabellator.config.weaponProperties[
          key as keyof typeof pabellator.config.weaponProperties
        ]?.mode === "manual" && this.document.system.properties[key]?.enabled,
    );
    if (manualKeys.length === 0) {
      return [];
    }
    const optionsHtml = [
      `<label style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.4rem;">
      <input type="radio" name="manualProp" value="" checked />
      <span>${game.i18n?.localize("Standard")}</span>
    </label>`,
      ...manualKeys.map(
        (key) => `
      <label style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.4rem;">
        <input type="radio" name="manualProp" value="${key}" />
        <span>${game.i18n?.localize(`PABELLATOR.sheets.weapon.properties.${key}`)}</span>
      </label>
    `,
      ),
    ].join("");

    // Todo: is getting its own ApplicationV2 anyway so fixing the typing is not worth it as long as it works
    // @ts-ignore
    return await foundry.applications.api.DialogV2.prompt({
      window: { title: this.document.name },
      content: `<form>${optionsHtml}</form>`,
      ok: {
        label: game.i18n?.localize("PABELLATOR.Roll"),
        callback: (event: PointerEvent, button: HTMLButtonElement) =>
          button.form?.querySelector<HTMLInputElement>(
            'input[name="manualProp"]:checked',
          )?.value || [],
      },
      rejectClose: false,
    });
  }

  private makeActivePropertyOverrides(
    propertyGrid: IPropertySelections[],
    currentProperties: WeaponDataModel["properties"],
  ) {
    return propertyGrid
      .filter(
        (property) =>
          property.active &&
          pabellator.config.weaponProperties[
            property.key as keyof typeof pabellator.config.weaponProperties
          ]?.overrides?.length > 0,
      )
      .map((property) => {
        const allowedPaths =
          pabellator.config.weaponProperties[
            property.key as keyof typeof pabellator.config.weaponProperties
          ].overrides;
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
          const schemaInfo = InspectSchemaField(this.document, path);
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
