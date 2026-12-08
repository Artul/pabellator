import {PrepareAttributes, PrepareSkills} from "../utils.js";
import {EquipmentDataModel} from "./abstracts/EquipmentDataModel.js";

const { SchemaField, NumberField, TypedObjectField, HTMLField } = foundry.data.fields;

export class CharacterDataModel extends foundry.abstract.TypeDataModel {
    static defineSchema() {
        return {
            age: new NumberField({ integer: true, initial: 20 }),
            level: new NumberField({ integer: true, initial: 1, min: 1 }),
            health: new SchemaField({
                value: new NumberField({ integer: true, initial: 8 }),
                maximum: new NumberField({ integer: true, initial: 8 }),
                temporary: new NumberField({ integer: true, initial: 0 }),
                deathProgress: new NumberField({ integer: true, initial: 0 }),
            }),
            healthGainsByLevel: new TypedObjectField(new NumberField({ integer: true })),
            attributes: new TypedObjectField(new NumberField({ integer: true, initial: 10 })),
            skills: new TypedObjectField(new NumberField({ integer: true, initial: 0 })),
            movement: new SchemaField({
                granted: new NumberField({ initial: 0, min: 0 })
            }),
            currencies: new TypedObjectField(new NumberField({ integer: true, initial: 0 })),
            biography: new HTMLField({ initial: "" }),
        }
    }
    prepareDerivedData() {
        const speciesItem = this.parent.items.find(i => i.type === "species");
        const baseSpeed = speciesItem?.system?.speed ?? 6;

        this.movement.speed = Math.max(0, baseSpeed);

        this.attributes = PrepareAttributes(this.attributes);
        this.skills = PrepareSkills(this.skills);
    }
    getRollData() {
        return {
            level: this.level,
            attributes: this.attributes,
            skills: this.skills,
        }
    }
    /**
     * Fügt dem Akteur für den aktuellen Kampfzug Bewegungsreichweite hinzu.
     * @param {number} [amount] - Meter, die hinzugefügt werden (Standard: volle Bewegungsrate des Akteurs)
     */
    async grantMovement(amount = null) {
        const add = amount ?? this.system.movement.speed;
        const current = this.system.movement.granted || 0;
        await this.update({ "system.movement.granted": current + add });
    }

    /**
     * Dummy-Funktion für Spezies-Slots (später durch das ausgerüstete Spezies-Item ersetzen).
     * Gibt die maximal verfügbaren Slots pro Typ für einen Menschen zurück.
     * @returns {Record<string, number>}
     */
    getSpeciesSlotCapacities() {
        return { hand: 2, body: 1, head: 1, finger: 5 };
    }
    /**
     * Berechnet live den aktuellen Slot-Status (max, used, free) aus Spezies + ausgerüsteten Items.
     */
    getEquipmentSlots() {
        const capacities = this.getSpeciesSlotCapacities();
        const slots = {};
        // 1. Alle konfigurierten Slot-Typen initialisieren
        for (const type of CONFIG.PABELLATOR.equipmentSlotTypes) {
            slots[type] = {
                label: `PABELLATOR.equipmentSlots.${type}`,
                max: capacities[type] ?? 0,
                used: 0,
                free: 0
            };
        }
        // 2. Belegte Slots aller aktuell ausgerüsteten Items summieren
        for (const item of this.parent.items) {
            if (!(item.system instanceof EquipmentDataModel) || !item.system.equipped) {
                continue;
            }
            const { type, size } = item.system.equipmentSlots;
            if (type && slots[type]) {
                slots[type].used += size;
            }
        }
        // 3. Freie Slots berechnen
        for (const data of Object.values(slots)) {
            data.free = data.max - data.used;
        }
        return slots;
    }
    /**
     * Prüft live, ob das übergebene Item noch ausgerüstet werden kann.
     */
    canEquipItem(item) {
        if (!(item.system instanceof EquipmentDataModel)) {
            return false;
        }
        if (item.system.equipped) {
            return true;
        }
        const { type, size } = item.system.equipmentSlots;
        if (!type || size <= 0) {
            return true; // Benötigt keinen begrenzten Slot
        }
        const slots = this.getEquipmentSlots();
        return (slots[type]?.free ?? 0) >= size;
    }
}
