import { EquipmentDataModel } from "./abstracts/EquipmentDataModel.js";
import {DamageField} from "../fields/DamageField.js";
import {FormulaField} from "../fields/FormulaField.js";
import {GetBaseRollDice} from "../utils.js";
import {DamageData} from "./fields/DamageData.js";
const { SchemaField, StringField, TypedObjectField, ObjectField, BooleanField } = foundry.data.fields;

export class WeaponDataModel extends EquipmentDataModel {
    static defineSchema() {
        return {
            ...super.defineSchema(),
            attackRoll: new SchemaField({
                attribute: new StringField({
                    initial: "",
                    blank: true,
                    choices: () => ({
                        "": "",
                        ...Object.fromEntries(CONFIG.PABELLATOR.attackRollAttributes.map((entry) => [entry, `PABELLATOR.attributes.${entry}`])),
                    }),
                }),
                skill: new StringField({
                    initial: "",
                    blank: true,
                    choices: () => ({
                        "": "",
                        ...Object.fromEntries(CONFIG.PABELLATOR.attackRollSkills.map((entry) => [entry, `PABELLATOR.skills.${entry}`])),
                    }),
                }),
                bonus: new FormulaField({ initial: "" }),
            }),
            damageRoll: new DamageField(), // make array to allow for multiple damage sections
            properties: new TypedObjectField(new SchemaField({
                enabled: new BooleanField({ initial: false }),
                overrides: new ObjectField(),
            }))
        }
    }
    /**
     * 1. Wendet alle "passive"-Eigenschaften direkt in prepareDerivedData an,
     * damit sie auf dem Sheet schon als Standardwerte sichtbar sind.
     */
    prepareDerivedData() {
        for (const [propertyKey, propertyOverrides] of Object.entries(this.properties)) {
            if (!propertyOverrides?.enabled) {
                continue;
            }
            const cfg = CONFIG.PABELLATOR.weaponProperties[propertyKey];
            if (cfg?.mode === "passive") {
                this.#applyOverridesToTarget(this, propertyKey, propertyOverrides);
            }
        }
    }
    /**
     * Berechnet die finalen Attack- und Damage-Daten für einen Angriff.
     * @param {string|null} manualChoice - Key der vom Spieler gewählten "manual"-Property (z.B. "versatile")
     */
    resolveAttackData(manualChoice = null) {
        const rollData = this.parent?.actor?.getRollData() ?? {};

        // 1. Startzustand klonen (enthält bereits "passive"-Properties aus prepareDerivedData)
        const resolved = {
            attackRoll: foundry.utils.deepClone(this.attackRoll),
            damageRoll: new DamageData(this.damageRoll.toObject(), { parent: this.parent })
        };

        // 2. Alle aktiven "best"-Properties mit ihren gespeicherten Override-Werten sammeln
        const activeBestProperties = Object.entries(CONFIG.PABELLATOR.weaponProperties)
          .filter(([key, cfg]) => cfg.mode === "best" && this.properties[key]?.enabled)
          .map(([key]) => [key, this.properties[key].overrides ?? {}]);

        // 3. Für attackRoll und damageRoll GETRENNT das beste Ergebnis unter allen "best"-Properties finden
        let bestAttackMax = this.#getMaxAttackTotal(resolved.attackRoll, rollData);
        let bestDamageMax = this.#getMaxDamageTotal(resolved.damageRoll, rollData);

        for (const [propKey, propOverrides] of activeBestProperties) {
            // Kandidat mit diesem einen "best"-Override testen
            const candidate = {
                attackRoll: foundry.utils.deepClone(resolved.attackRoll),
                damageRoll: new DamageData(resolved.damageRoll.toObject(), { parent: this.parent })
            };
            this.#applyOverridesToTarget(candidate, propKey, propOverrides);

            // A) Prüfen, ob dieser Kandidat einen besseren attackRoll liefert
            const candAttackMax = this.#getMaxAttackTotal(candidate.attackRoll, rollData);
            if (candAttackMax > bestAttackMax) {
                bestAttackMax = candAttackMax;
                resolved.attackRoll = candidate.attackRoll;
            }

            // B) Unabhängig davon prüfen, ob dieser Kandidat einen besseren damageRoll liefert
            const candDamageMax = this.#getMaxDamageTotal(candidate.damageRoll, rollData);
            if (candDamageMax > bestDamageMax) {
                bestDamageMax = candDamageMax;
                resolved.damageRoll = candidate.damageRoll;
            }
        }

        // 4. Die gewählte "manual"-Property als letzte finale Überschreibung anwenden
        // (Falls manualChoice als Array übergeben wird, nimm einfach das erste Element)
        const chosenManualKey = Array.isArray(manualChoice) ? manualChoice[0] : manualChoice;
        if (chosenManualKey && CONFIG.PABELLATOR.weaponProperties[chosenManualKey]?.mode === "manual" && this.properties[chosenManualKey]?.enabled) {
            this.#applyOverridesToTarget(resolved, chosenManualKey,this.properties[chosenManualKey].overrides ?? {});
        }
        return resolved;
    }

    async GetAttackRollBonusFormula() {
        try {
            const rollData = this.parent?.actor?.getRollData() ?? {};
            const {attackRoll} = this.resolveAttackData();
            const rawRollFormula = this.#buildAttackRollBonuses(attackRoll);
            const roll = await new Roll(rawRollFormula, rollData).evaluate();
            return roll.formula;
        } catch (error) {
            console.error("Fehler beim Erstellen des Attack Rolls:", error);
            return "-";
        }
    }
    async GetDamageRollFormula() {
        const rollData = this.parent?.actor?.getRollData() ?? {};
        const roll = await this.resolveAttackData().damageRoll.toRoll(rollData).evaluate();
        return roll.formula;
    }
    /**
     * Hilfsmethode: Überschreibt gezielt erlaubte Pfade auf einem Ziel-Objekt
     */
    #applyOverridesToTarget(target, propertyKey, propertyOverrides) {
        const allowed = CONFIG.PABELLATOR.weaponProperties[propertyKey]?.overrides ?? [];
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
    #getMaxAttackTotal(attackRoll, rollData) {
        const attributeValue = foundry.utils.getProperty(rollData, `attributes.${attackRoll.attribute}.modifier`) ?? 0;
        const skillValue = foundry.utils.getProperty(rollData, `skills.${attackRoll.skill}`) ?? 0;
        const bonusFormula = attackRoll.bonus || "0";
        // Wandelt z.B. "skills.ranged" in "@skills.ranged" um und wertet das Maximum aus
        const normalized = String(bonusFormula).replace(/(?<![@\w.])([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)+)/g, "@$1");
        const bonusMax = new Roll(normalized, rollData).evaluateSync({ maximize: true }).total;
        return Number(attributeValue) + Number(skillValue) + bonusMax;
    }
    /**
     * Hilfsmethode: Berechnet das theoretische Maximum für damageRoll
     */
    #getMaxDamageTotal(damageData, rollData) {
        return damageData.toRoll(rollData).evaluateSync({ maximize: true }).total;
    }
    /**
     * Führt den Angriffswurf aus und postet ihn in den Chat.
     * @param {string[]} manualChoices - Optionale manuelle Properties (z.B. ["versatile"])
     */
    async rollAttack(manualChoices = []) {
        const actor = this.parent.actor;
        const rollData = actor?.getRollData() ?? {};
        const { attackRoll } = this.resolveAttackData(manualChoices);
        const roll = await new Roll(`1d20 + ${this.#buildAttackRollBonuses(attackRoll)}`, rollData).evaluate();
        return roll.toMessage({
            speaker: ChatMessage.getSpeaker({ actor }),
            flavor: `${this.parent.name} — ${game.i18n.localize("PABELLATOR.sheets.weapon.attackRollTitle")}`
        });
    }
    #buildAttackRollBonuses(attackRoll) {
        const parts = [];
        if (attackRoll.attribute) {
            parts.push(`@attributes.${attackRoll.attribute}.modifier`);
        }
        if (attackRoll.skill) {
            parts.push(`@skills.${attackRoll.skill}.modifier`);
        }
        if (attackRoll.bonus) {
            const normalizedBonus = String(attackRoll.bonus).replace(/(?<![@\w.])([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)+)/g, "@$1");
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
     * @param {string[]} manualChoices - Optionale manuelle Properties (z.B. ["versatile"])
     */
    async rollDamage(manualChoices = []) {
        const actor = this.parent.actor;
        const rollData = actor?.getRollData() ?? {};
        const { damageRoll } = this.resolveAttackData(manualChoices);

        const roll = await damageRoll.toRoll(rollData).evaluate();
        const typeLabel = damageRoll.type ? ` (${game.i18n.localize(`PABELLATOR.damageTypes.${damageRoll.type}`)})` : "";

        return roll.toMessage({
            speaker: ChatMessage.getSpeaker({ actor }),
            flavor: `${this.parent.name} — ${game.i18n.localize("PABELLATOR.sheets.weapon.damageRollTitle")}${typeLabel}`
        });
    }



    /**
     * Führt einen vollständigen Waffenangriff (Angriff + Schaden) aus und postet eine kombinierte Chat-Karte.
     * @param {object} options
     * @param {"normal"|"advantage"|"disadvantage"} [options.advantageMode="normal"]
     * @param {string|null} [options.manualChoice=null]
     */
    async useWeapon({ advantageMode = "normal", manualChoice = null } = {}) {
        const actor = this.parent.actor;
        const rollData = actor?.getRollData() ?? {};
        const { attackRoll, damageRoll } = this.resolveAttackData(manualChoice);

        // 1. Angriffswurf bauen (Normal: 1d20, Vorteil: 2d20kh1, Nachteil: 2d20kl1)
        // Falls dein System einen anderen Basiswürfel nutzt (z.B. 2d6), passe die drei Strings hier an:
        const baseDiceFormula = GetBaseRollDice(advantageMode);

        const attackFormulaParts = [baseDiceFormula, this.#buildAttackRollBonuses(attackRoll)];

        const evaluatedAttackRoll = await new Roll(attackFormulaParts.join(" + "), rollData).evaluate();

        // 2. Schadenswurf bauen und auswerten
        const evaluatedDamageRoll = await damageRoll.toRoll(rollData).evaluate();

        // 3. Aktive Eigenschaften & Schadensart für die Anzeige sammeln
        const activePropertyLabels = Object.entries(this.properties)
          .filter(([propertyKey, propertyData]) => propertyData?.enabled && (CONFIG.PABELLATOR.weaponProperties[propertyKey].mode !== "manual" || (manualChoice === propertyKey) ))
          .map(([propertyKey]) => game.i18n.localize(`PABELLATOR.sheets.weapon.properties.${propertyKey}`));

        const damageTypeLabel = damageRoll.type ? game.i18n.localize(`PABELLATOR.damageTypes.${damageRoll.type}`) : "";

        const advantageLabel = advantageMode !== "normal" ? game.i18n.localize(`PABELLATOR.advantageModes.${advantageMode}`) : "";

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
              damageRollHtml
          }
        );

        // 5. Nachricht mit beiden Rolls im `rolls`-Array erstellen (wichtig für 3D-Würfel!)
        return ChatMessage.create({
            speaker: ChatMessage.getSpeaker({ actor }),
            content: chatContent,
            rolls: [evaluatedAttackRoll, evaluatedDamageRoll],
            sound: CONFIG.sounds.dice
        });
    }
}
