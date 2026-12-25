import { PrepareAttributes, PrepareSkills } from "../utils/utils.js";
import { EquipmentDataModel } from "./abstracts/EquipmentDataModel.js";

const { SchemaField, NumberField, TypedObjectField, HTMLField } =
  foundry.data.fields;

interface ICharacterDataModelSchema extends foundry.data.fields.DataSchema {
  age: foundry.data.fields.NumberField;
  level: foundry.data.fields.NumberField;
  health: foundry.data.fields.SchemaField<{
    value: foundry.data.fields.NumberField;
    maximum: foundry.data.fields.NumberField;
    temporary: foundry.data.fields.NumberField;
    deathProgress: foundry.data.fields.NumberField;
  }>;
  healthGainsByLevel: foundry.data.fields.TypedObjectField<foundry.data.fields.NumberField>;
  attributes: foundry.data.fields.TypedObjectField<foundry.data.fields.NumberField>;
  skills: foundry.data.fields.TypedObjectField<foundry.data.fields.NumberField>;
  movement: foundry.data.fields.SchemaField<{
    granted: foundry.data.fields.NumberField;
  }>;
  currencies: foundry.data.fields.TypedObjectField<foundry.data.fields.NumberField>;
  biography: foundry.data.fields.HTMLField;
}

export class CharacterDataModel extends foundry.abstract.TypeDataModel<
  ReturnType<typeof CharacterDataModel.defineSchema>,
  Actor.Implementation
> {
  declare movement: {
    granted: number;
    base: number;
    speed: number;
  };
  static override defineSchema() {
    return {
      age: new NumberField({ integer: true, initial: 20 }),
      level: new NumberField({ integer: true, initial: 1, min: 1 }),
      health: new SchemaField({
        value: new NumberField({ integer: true, initial: 8 }),
        maximum: new NumberField({ integer: true, initial: 8 }),
        temporary: new NumberField({ integer: true, initial: 0 }),
        deathProgress: new NumberField({ integer: true, initial: 0 }),
      }),
      healthGainsByLevel: new TypedObjectField(
        new NumberField({ integer: true }),
      ),
      attributes: new TypedObjectField(
        new NumberField({ integer: true, initial: 10 }),
      ),
      skills: new TypedObjectField(
        new NumberField({ integer: true, initial: 0 }),
      ),
      movement: new SchemaField({
        granted: new NumberField({ initial: 0, min: 0 }),
      }),
      currencies: new TypedObjectField(
        new NumberField({ integer: true, initial: 0 }),
      ),
      biography: new HTMLField({ initial: "" }),
    };
  }
  override prepareDerivedData() {
    const species = this.parent.items.find((item) => item.type === "species");
    const baseSpeed = Math.max(0, Number(species?.system?.movementRate ?? 6));
    this.movement.base = baseSpeed;
    this.movement.speed = baseSpeed;
    this.attributes = PrepareAttributes(this.attributes);
    this.skills = PrepareSkills(this.skills);
  }
  getRollData() {
    return {
      level: this.level,
      attributes: this.attributes,
      skills: this.skills,
    };
  }

  /**
   * Dummy-Funktion für Spezies-Slots (später durch das ausgerüstete Spezies-Item ersetzen).
   * Gibt die maximal verfügbaren Slots pro Typ für einen Menschen zurück.
   * @returns {Record<string, number>}
   */
  getSpeciesSlotCapacities(): Record<string, number> {
    return { hand: 2, body: 1, head: 1, finger: 5 };
  }
  /**
   * Berechnet live den aktuellen Slot-Status (max, used, free) aus Spezies + ausgerüsteten Items.
   */
  getEquipmentSlots() {
    const capacities = this.getSpeciesSlotCapacities();
    const slots = new Map<
      string,
      { label: string; max: number; used: number; free: number }
    >();
    // 1. Alle konfigurierten Slot-Typen initialisieren
    for (const type of CONFIG.PABELLATOR.equipmentSlotTypes) {
      slots.set(type, {
        label: `PABELLATOR.equipmentSlots.${type}`,
        max: capacities[type] ?? 0,
        used: 0,
        free: 0,
      });
    }
    // 2. Belegte Slots aller aktuell ausgerüsteten Items summieren
    for (const item of this.parent.items) {
      if (
        !(item.system instanceof EquipmentDataModel) ||
        !item.system.equipped
      ) {
        continue;
      }
      const { type, size } = item.system.equipmentSlots;
      const slotData = slots.get(type);
      if (type && slotData) {
        slots.set(type, { ...slotData, used: slotData.used + size });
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
  canEquipItem(item: Item): boolean {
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
    return (slots.get(type)?.free ?? 0) >= size;
  }
}
