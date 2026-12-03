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