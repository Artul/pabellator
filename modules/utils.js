import {AdvancementRegistry} from "./models/advancements/AdvancementRegistry.js";

export function ScoreToModifier(score) {
    if (score <= 2) return -4;
    if (score <= 4) return -3;
    if (score <= 6) return -2;
    if (score <= 8) return -1;
    if (score <= 11) return 0;
    if (score <= 14) return 1;
    if (score <= 17) return 2;
    if (score <= 19) return 3;
    return 4;
}

export function PrepareAttributes(attributes) {
    let newAttributes = {};
    Object.keys(CONFIG.PABELLATOR.attributes).forEach((attributeKey) => {
        const attributeValue = Number(attributes[attributeKey] ?? 0);
        newAttributes[attributeKey] = {
            value: attributeValue,
            modifier: ScoreToModifier(attributeValue),
        };
    });
    return newAttributes;
}
export function PrepareSkills(skills) {
    let newSkills = {};
    Object.values(CONFIG.PABELLATOR.skills).forEach((category) => {
        Object.values(category.subcategories).forEach((subcategory) => {
           Object.keys(subcategory).forEach((skillKey) => {
               const skillValue = Number(skills[skillKey] ?? 0);
               newSkills[skillKey] = {
                   value: skillValue,
                   modifier: CONFIG.PABELLATOR.skillBonuses[skillValue].bonus,
               };
           })
        });
        Object.keys(category.skills).forEach((skillKey) => {
            const skillValue = Number(skills[skillKey] ?? 0);
            newSkills[skillKey] = {
                value: skillValue,
                modifier: CONFIG.PABELLATOR.skillBonuses[skillValue].bonus,
            };
        });
    });
    return newSkills;
}
export function GetBaseRollDice(advantageMode = "normal") {
    if (advantageMode === "advantage") {
        return "2d20kh1";
    }
    if (advantageMode === "disadvantage") {
        return "2d20kl1";
    }
    return "1d20";
}
export function GetAdvantageMode(event) {
    let advantageMode = "normal";
    if (event.altKey) {
        advantageMode = "advantage";
    } else if (event.ctrlKey) {
        advantageMode = "disadvantage";
    }
    return advantageMode;
}
export function mapAdvancements(items) {
  if (!items) {
    return [];
  }
  const advancementsByLevel = new Map();
  for (const item of items) {
    // 1. Prüfen, ob überhaupt ein Type vorhanden ist
    const itemData = item?.toObject();
    if (!itemData?.type) {
      continue;
    }
    // 2. Prüfen, ob für diesen Type ein Model registriert ist
    const AdvancementModel = AdvancementRegistry.get(itemData.type);
    if (!AdvancementModel) {
      continue;
    }
    // 3. Prüfen, ob das Item tatsächlich eine Instanz dieses Models ist
    if (!(item instanceof AdvancementModel)) {
      continue;
    }
    const level = item.level;
    if (!advancementsByLevel.has(level)) {
      advancementsByLevel.set(level, []);
    }
    advancementsByLevel.get(level).push({
      id: item.id,
      icon: item.constructor.icon,
      content: item.toTableHTML(item)
    });
  }

  return Array.from(advancementsByLevel, ([level, advancements]) => ({ level, advancements }))
    .sort((a, b) => a.level - b.level);
}







/**
 * A funktion to get the corner coordinates of a measure template
 *
 * @param {MeasureTemplateDocument} document
 * @returns {[{x:number, y:number}, {x:number, y:number}]}
 */
export function GetMeasureTemplateCornerCoordinates(document) {
    switch (document.t) {
        case "circle":
            return GetCircleCorners(document);
        case "rect":
            return GetRectCorners(document);
        case "cone":
        case "ray":
            return GetPolygonCorners(document);
        default:
            return [
                { x: document.x, y: document.y, },
                { x: document.x, y: document.y, }
            ];
    }
}
function GetCircleCorners(document) {
    const radius = document._object.shape.radius;
    return [
        { x: document.x - radius, y: document.y - radius },
        { x: document.x + radius, y: document.y + radius }
    ];
}
function GetRectCorners(document) {
    const shape = document._object.shape;
    return [
        {
            x: document.x + shape.x,
            y: document.y + shape.y,
        },
        {
            x: document.x + shape.x + shape.width,
            y: document.y + shape.y + shape.height,
        }
    ];
}
function GetPolygonCorners(document) {
    const points = document._object.shape.points;
    const xCoordinates = [];
    const yCoordinates = [];

    for (let index = 0; index < points.length; index += 2) {
        xCoordinates.push(document.x + points[index]);
        yCoordinates.push(document.y + points[index + 1]);
    }

    return [
        { x: Math.min(...xCoordinates), y: Math.min(...yCoordinates) },
        { x: Math.max(...xCoordinates), y: Math.max(...yCoordinates) }
    ];
}