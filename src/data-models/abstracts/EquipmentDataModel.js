import { ItemDataModel } from "./ItemDataModel.js";
const { SchemaField, StringField, NumberField, BooleanField } = foundry.data.fields;

export class EquipmentDataModel extends ItemDataModel {
    static defineSchema() {
        return {
            ...super.defineSchema(),
            equipped: new BooleanField({ initial: false }),
            equipmentSlots: new SchemaField({
                type: new StringField({
                    initial: "",
                    blank: true,
                    choices: () => Object.fromEntries(
                      CONFIG.PABELLATOR.equipmentSlots.map((entry) => [entry, `PABELLATOR.equipmentSlots.${entry}`]),
                    )
                }),
                size: new NumberField({ initial: 0 }),
            }),
        }
    }
}