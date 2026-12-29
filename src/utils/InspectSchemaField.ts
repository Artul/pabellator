import { PaBellatorItem } from "../documents/PaBellatorItem";
import { PaBellatorActor } from "../documents/PaBellatorActor";

export interface ISchemaFieldInformation {
  readonly isSelect: boolean;
  readonly isNumber: boolean;
  readonly options: Record<string, string> | null;
  readonly localizeOptions: boolean;
}
export function InspectSchemaField(
  document: PaBellatorItem | PaBellatorActor,
  path: string,
): ISchemaFieldInformation {
  const field = document.system.schema.getField(path);
  if (!field) {
    return {
      isSelect: false,
      isNumber: false,
      options: null,
      localizeOptions: false,
    };
  }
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
  if (field instanceof foundry.data.fields.NumberField) {
    return {
      isSelect: false,
      isNumber: true,
      options: null,
      localizeOptions: false,
    };
  }
  return {
    isSelect: false,
    isNumber: false,
    options: null,
    localizeOptions: false,
  };
}
