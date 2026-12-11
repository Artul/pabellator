const { HTMLField, NumberField, SchemaField, StringField } = foundry.data.fields;

export class ItemDataModel extends foundry.abstract.TypeDataModel {
    static defineSchema() {
        return {
            description: new HTMLField({ initial: "" }),
            price: new SchemaField({
                value: new NumberField({ initial: 0 }),
                currency: new StringField({ initial: () => Object.keys(CONFIG.PABELLATOR.currencies)[0] ?? null }),
            }),
            weight: new NumberField({ initial: 0, min: 0 }),
            quantity: new NumberField({ integer: true, min: 0, initial: 1 }),
        }
    }
    get totalWeight() {
        return this.weight * this.quantity;
    }
}
