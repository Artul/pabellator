import {
  EquipmentDataModel,
  IEquipmentDataModelSchema,
} from "./abstracts/EquipmentDataModel";
import { DamageField } from "../data-fields/DamageField.js";
import { FormulaField } from "../data-fields/FormulaField.js";
import { GetBaseRollDice } from "../utils/GetBaseRollDice.js";
import { DamageData } from "./fields/DamageData.js";
import { IAttackRoll } from "../types/IAttackRoll";
import { AnyObject } from "fvtt-types/utils";
const {
  SchemaField,
  StringField,
  TypedObjectField,
  ObjectField,
  BooleanField,
} = foundry.data.fields;

interface IWeaponDataModelSchema extends IEquipmentDataModelSchema {
  attackRoll: foundry.data.fields.SchemaField<{
    attribute: foundry.data.fields.StringField;
    skill: foundry.data.fields.StringField;
    bonus: foundry.data.fields.StringField;
  }>;
  damageRoll: DamageField;
  properties: foundry.data.fields.TypedObjectField<
    foundry.data.fields.SchemaField<{
      enabled: foundry.data.fields.BooleanField;
      overrides: foundry.data.fields.ObjectField;
    }>
  >;
}

export class WeaponDataModel extends EquipmentDataModel<IWeaponDataModelSchema> {
  declare attackRoll: {
    attribute: string;
    skill: string;
    bonus: string;
  };
  declare damageRoll: DamageData;
  declare properties: {
    [x: string]: {
      enabled: boolean;
      overrides: AnyObject;
    };
  };
  static override defineSchema() {
    return {
      ...super.defineSchema(),
      attackRoll: new SchemaField({
        attribute: new StringField({
          initial: "",
          blank: true,
          choices: () => ({
            "": "",
            ...Object.fromEntries(
              pabellator.config.attackRollAttributes.map((entry) => [
                entry,
                `PABELLATOR.attributes.${entry}`,
              ]),
            ),
          }),
        }),
        skill: new StringField({
          initial: "",
          blank: true,
          choices: () => ({
            "": "",
            ...Object.fromEntries(
              pabellator.config.attackRollSkills.map((entry) => [
                entry,
                `PABELLATOR.skills.${entry}`,
              ]),
            ),
          }),
        }),
        bonus: new FormulaField({ initial: "" }),
      }),
      damageRoll: new DamageField(), // todo: make something to allow for multiple damage sections
      properties: new TypedObjectField(
        new SchemaField({
          enabled: new BooleanField({ initial: false }),
          overrides: new ObjectField(),
        }),
      ),
    };
  }
  /**
   * 1. Wendet alle "passive"-Eigenschaften direkt in prepareDerivedData an,
   * damit sie auf dem Sheet schon als Standardwerte sichtbar sind.
   */
  public override prepareDerivedData() {
    for (const [propertyKey, propertyOverrides] of Object.entries(
      this.properties,
    )) {
      if (!propertyOverrides?.enabled) {
        continue;
      }
      const config =
        pabellator.config.weaponProperties[
          propertyKey as keyof typeof pabellator.config.weaponProperties
        ];
      if (config?.mode === "passive") {
        this.applyOverridesToTarget(
          this,
          propertyKey as keyof typeof pabellator.config.weaponProperties,
          propertyOverrides,
        );
      }
    }
  }
  /**
   * Berechnet die finalen Attack- und Damage-Daten für einen Angriff.
   * @param {string|null} manualChoice - Key der vom Spieler gewählten "manual"-Property (z.B. "versatile")
   */
  public resolveAttackData(manualChoice: string | null = null): {
    attackRoll: IAttackRoll;
    damageRoll: DamageData;
  } {
    const rollData = this.parent?.actor?.getRollData() ?? {};
    // 1. Startzustand klonen (enthält bereits "passive"-Properties aus prepareDerivedData)
    const resolved = {
      attackRoll: foundry.utils.deepClone(this.attackRoll),
      damageRoll: new DamageData(this.damageRoll.toObject(), {
        parent: this.parent,
      }),
    };
    // 2. Alle aktiven "best"-Properties mit ihren gespeicherten Override-Werten sammeln
    const activeBestProperties = Object.entries(
      pabellator.config.weaponProperties,
    )
      .filter(
        ([key, cfg]) => cfg.mode === "best" && this.properties[key]?.enabled,
      )
      .map(([key]) => [key, this.properties[key].overrides ?? {}]) as [
      [string, AnyObject],
    ];
    // 3. Für attackRoll und damageRoll GETRENNT das beste Ergebnis unter allen "best"-Properties finden
    let bestAttackMax = this.getMaxAttackTotal(resolved.attackRoll, rollData);
    let bestDamageMax = this.getMaxDamageTotal(resolved.damageRoll, rollData);

    for (const [propKey, propOverrides] of activeBestProperties) {
      // Kandidat mit diesem einen "best"-Override testen
      const candidate = {
        attackRoll: foundry.utils.deepClone(resolved.attackRoll),
        damageRoll: new DamageData(resolved.damageRoll.toObject(), {
          parent: this.parent,
        }),
      };
      this.applyOverridesToTarget(
        candidate,
        propKey as keyof typeof pabellator.config.weaponProperties,
        propOverrides,
      );

      // A) Prüfen, ob dieser Kandidat einen besseren attackRoll liefert
      const candAttackMax = this.getMaxAttackTotal(
        candidate.attackRoll,
        rollData,
      );
      if (candAttackMax > bestAttackMax) {
        bestAttackMax = candAttackMax;
        resolved.attackRoll = candidate.attackRoll;
      }

      // B) Unabhängig davon prüfen, ob dieser Kandidat einen besseren damageRoll liefert
      const candDamageMax = this.getMaxDamageTotal(
        candidate.damageRoll,
        rollData,
      );
      if (candDamageMax > bestDamageMax) {
        bestDamageMax = candDamageMax;
        resolved.damageRoll = candidate.damageRoll;
      }
    }

    // 4. Die gewählte "manual"-Property als letzte finale Überschreibung anwenden
    // (Falls manualChoice als Array übergeben wird, nimm einfach das erste Element)
    const chosenManualKey = Array.isArray(manualChoice)
      ? manualChoice[0]
      : manualChoice;
    if (
      chosenManualKey &&
      pabellator.config.weaponProperties[
        chosenManualKey as keyof typeof pabellator.config.weaponProperties
      ].mode === "manual" &&
      this.properties[chosenManualKey]?.enabled
    ) {
      this.applyOverridesToTarget(
        resolved,
        chosenManualKey,
        this.properties[chosenManualKey].overrides ?? {},
      );
    }
    return resolved;
  }

  public async GetAttackRollBonusFormula() {
    try {
      const rollData = this.parent?.actor?.getRollData() ?? {};
      const { attackRoll } = this.resolveAttackData();
      const rawRollFormula = this.buildAttackRollBonuses(attackRoll);
      const roll = await new Roll(rawRollFormula, rollData).evaluate();
      return roll.formula;
    } catch (error) {
      console.error("Fehler beim Erstellen des Attack Rolls:", error);
      return "-";
    }
  }
  public async GetDamageRollFormula() {
    const rollData = this.parent?.actor?.getRollData() ?? {};
    const roll = await this.resolveAttackData()
      .damageRoll.toRoll(rollData)
      .evaluate();
    return roll.formula;
  }
  /**
   * Hilfsmethode: Überschreibt gezielt erlaubte Pfade auf einem Ziel-Objekt
   */
  private applyOverridesToTarget(
    target: object,
    propertyKey: keyof typeof pabellator.config.weaponProperties,
    propertyOverrides: AnyObject,
  ) {
    const allowed =
      pabellator.config.weaponProperties[propertyKey]?.overrides ?? [];
    const flatOverrides = foundry.utils.flattenObject(propertyOverrides);
    for (const [path, value] of Object.entries(flatOverrides)) {
      if (value !== null && value !== "" && allowed.includes(path)) {
        foundry.utils.setProperty(target, path, value);
      }
    }
  }
  /**
   * Hilfsmethode: Berechnet das theoretische Maximum für attackRoll (Attribute + Skill + Bonus)
   */
  private getMaxAttackTotal(attackRoll: IAttackRoll, rollData: AnyObject) {
    const attributeValue =
      foundry.utils.getProperty(
        rollData,
        `attributes.${attackRoll.attribute}.modifier`,
      ) ?? 0;
    const skillValue =
      foundry.utils.getProperty(rollData, `skills.${attackRoll.skill}`) ?? 0;
    const bonusFormula = attackRoll.bonus || "0";
    // Wandelt z.B. "skills.ranged" in "@skills.ranged" um und wertet das Maximum aus
    const normalized = String(bonusFormula).replace(
      /(?<![@\w.])([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)+)/g,
      "@$1",
    );
    const bonusMax = new Roll(normalized, rollData).evaluateSync({
      maximize: true,
    }).total;
    return Number(attributeValue) + Number(skillValue) + bonusMax;
  }
  /**
   * Hilfsmethode: Berechnet das theoretische Maximum für damageRoll
   */
  private getMaxDamageTotal(damageData: DamageData, rollData: AnyObject) {
    return damageData.toRoll(rollData).evaluateSync({ maximize: true }).total;
  }
  /**
   * Führt den Angriffswurf aus und postet ihn in den Chat.
   * @param {string} manualChoice - Optionale manuelle Properties (z.B. ["versatile"])
   */
  public async rollAttack(manualChoice: string | null = null) {
    const actor = this.parent.actor;
    const rollData = actor?.getRollData() ?? {};
    const { attackRoll } = this.resolveAttackData(manualChoice);
    const roll = await new Roll(
      `1d20 + ${this.buildAttackRollBonuses(attackRoll)}`,
      rollData,
    ).evaluate();
    return roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: actor as Actor.Stored | null }),
      flavor: `${this.parent.name} — ${game.i18n?.localize("PABELLATOR.sheets.weapon.attackRollTitle")}`,
    });
  }
  private buildAttackRollBonuses(attackRoll: IAttackRoll) {
    const parts = [];
    if (attackRoll.attribute) {
      parts.push(`@attributes.${attackRoll.attribute}.modifier`);
    }
    if (attackRoll.skill) {
      parts.push(`@skills.${attackRoll.skill}.modifier`);
    }
    if (attackRoll.bonus) {
      const normalizedBonus = String(attackRoll.bonus).replace(
        /(?<![@\w.])([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)+)/g,
        "@$1",
      );
      parts.push(normalizedBonus);
    }
    const formula = parts.join(" + ").trim();
    if (formula === "") {
      return "0";
    }
    return formula;
  }
  /**
   * Führt den Schadenswurf aus und postet ihn in den Chat.
   * @param {string} manualChoice - Optionale manuelle Properties (z.B. ["versatile"])
   */
  public async rollDamage(manualChoice: string | null = null) {
    const actor = this.parent.actor;
    const rollData = actor?.getRollData() ?? {};
    const { damageRoll } = this.resolveAttackData(manualChoice);

    const roll = await damageRoll.toRoll(rollData).evaluate();
    const typeLabel = damageRoll.type
      ? ` (${game.i18n?.localize(`PABELLATOR.damageTypes.${damageRoll.type}`)})`
      : "";

    return roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: actor as Actor.Stored | null }),
      flavor: `${this.parent.name} — ${game.i18n?.localize("PABELLATOR.sheets.weapon.damageRollTitle")}${typeLabel}`,
    });
  }

  /**
   * Führt einen vollständigen Waffenangriff (Angriff + Schaden) aus und postet eine kombinierte Chat-Karte.
   * @param {object} options
   * @param {"normal"|"advantage"|"disadvantage"} [options.advantageMode="normal"]
   * @param {string|null} [options.manualChoice=null]
   */
  public async useWeapon({
    advantageMode = "normal",
    manualChoice = null,
  } = {}) {
    const actor = this.parent.actor;
    const rollData = actor?.getRollData() ?? {};
    const { attackRoll, damageRoll } = this.resolveAttackData(manualChoice);

    // 1. Angriffswurf bauen (Normal: 1d20, Vorteil: 2d20kh1, Nachteil: 2d20kl1)
    // Falls dein System einen anderen Basiswürfel nutzt (z.B. 2d6), passe die drei Strings hier an:
    const baseDiceFormula = GetBaseRollDice(advantageMode);

    const attackFormulaParts = [
      baseDiceFormula,
      this.buildAttackRollBonuses(attackRoll),
    ];

    const evaluatedAttackRoll = await new Roll(
      attackFormulaParts.join(" + "),
      rollData,
    ).evaluate();

    // 2. Schadenswurf bauen und auswerten
    const evaluatedDamageRoll = await damageRoll.toRoll(rollData).evaluate();

    // 3. Aktive Eigenschaften & Schadensart für die Anzeige sammeln
    const activePropertyLabels = Object.entries(this.properties)
      .filter(
        ([propertyKey, propertyData]) =>
          propertyData?.enabled &&
          (pabellator.config.weaponProperties[
            propertyKey as keyof typeof pabellator.config.weaponProperties
          ].mode !== "manual" ||
            manualChoice === propertyKey),
      )
      .map(([propertyKey]) =>
        game.i18n?.localize(
          `PABELLATOR.sheets.weapon.properties.${propertyKey}`,
        ),
      );

    const damageTypeLabel = damageRoll.type
      ? game.i18n?.localize(`PABELLATOR.damageTypes.${damageRoll.type}`)
      : "";

    const advantageLabel =
      advantageMode !== "normal"
        ? game.i18n?.localize(`PABELLATOR.advantageModes.${advantageMode}`)
        : "";

    const attackRollHtml = await evaluatedAttackRoll.render();
    const damageRollHtml = await evaluatedDamageRoll.render();
    // 4. Chat-Template rendern
    const chatContent = await foundry.applications.handlebars.renderTemplate(
      "systems/pabellator/templates/chat/WeaponAttackCard.hbs",
      {
        weapon: this.parent,
        advantageLabel,
        damageTypeLabel,
        activePropertyLabels,
        attackRollHtml,
        damageRollHtml,
      },
    );

    // 5. Nachricht mit beiden Rolls im `rolls`-Array erstellen (wichtig für 3D-Würfel!)
    return ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: actor as Actor.Stored | null }),
      content: chatContent,
      rolls: [evaluatedAttackRoll, evaluatedDamageRoll],
      sound: CONFIG.sounds.dice,
    });
  }
}
