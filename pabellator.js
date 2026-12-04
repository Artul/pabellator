import { PABELLATOR } from "./modules/config.js";
import { CharacterSheet } from "./modules/sheets/CharacterSheet.js";
import { CharacterDataModel } from "./modules/models/CharacterDataModel.js";
import { WeaponDataModel } from "./modules/models/WeaponDataModel.js";
import { ArmorDataModel } from "./modules/models/ArmorDataModel.js";
import { PaBellatorItem } from "./modules/objects/PaBellatorItem.js";
import { PaBellatorActor } from "./modules/objects/PaBellatorActor.js";
import {WeaponSheet} from "./modules/sheets/WeaponSheet.js";
import {ItemSheet} from "./modules/sheets/ItemSheet.js";
import {ItemDataModel} from "./modules/models/abstracts/ItemDataModel.js";
import {ArmorSheet} from "./modules/sheets/ArmorSheet.js";
import {InitKeybinds} from "./modules/keybinds.js";
import {InitSettings} from "./modules/settings.js";
import {InitSpectatorCamera} from "./modules/spectatorCamera.js";

Hooks.once("init", async () => {
    console.log("PaBellator | Initializing Pen and Bellator System");
    game.pabellator = {};
    InitKeybinds();

    CONFIG.PABELLATOR = PABELLATOR;
    CONFIG.INITIALIZING = true;

    CONFIG.Actor.documentClass = PaBellatorActor;
    CONFIG.Actor.dataModels = {
        character: CharacterDataModel,
    };

    CONFIG.Item.documentClass = PaBellatorItem;
    CONFIG.Item.dataModels = {
        weapon: WeaponDataModel,
        armor: ArmorDataModel,
        loot: ItemDataModel,
    };

    foundry.applications.apps.DocumentSheetConfig.unregisterSheet(Actor, "core", foundry.appv1.sheets.ActorSheet);
    foundry.applications.apps.DocumentSheetConfig.registerSheet(Actor, "pabellator", CharacterSheet, { types: ["character"], makeDefault: true, label: "PABELLATOR.SheetClassCharacter" });

    foundry.applications.apps.DocumentSheetConfig.unregisterSheet(Item, "core", foundry.appv1.sheets.ActorSheet);
    foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, "pabellator", ArmorSheet, { types: ["armor"], makeDefault: true, label: "PABELLATOR.SheetClassArmor" });
    foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, "pabellator", WeaponSheet, { types: ["weapon"], makeDefault: true, label: "PABELLATOR.SheetClassWeapon" });
    foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, "pabellator", ItemSheet, { types: ["loot"], makeDefault: true, label: "PABELLATOR.SheetClassLoot" });

    preloadHandlebarsTemplates();
    registerHandlebarsHelpers();
});

Hooks.once("ready", async () => {
    InitSettings();
    InitSpectatorCamera();
    game.socket.on("module.pabellator", (event) => {
        if (event === "toggle-combat-mode") {
            game.pabellator.spectatorCamera?.ToggleCombatMode();
        }
    });

   CONFIG.INITIALIZING = false;
   if (!game.user.isGM) {
       return;
   }
});
Hooks.on("renderChatMessageHTML", (message, html) => {
    html.querySelectorAll(".pabellator.chat-card .dice-roll").forEach(rollElement => {
        rollElement.addEventListener("click", () => {
            rollElement.querySelector(".dice-tooltip")?.classList.toggle("expanded");
        });
    });
});
function preloadHandlebarsTemplates() {
    const templatePaths = [
        // "systems/pabellator/templates/partials/template.hbs",
        "systems/pabellator/templates/chat/WeaponAttackCard.hbs",
        "systems/pabellator/templates/sheets/EditToggle.hbs",
        "systems/pabellator/templates/sheets/Progressbar.hbs",
        "systems/pabellator/templates/sheets/character/Attributes.hbs",
        "systems/pabellator/templates/sheets/character/CharacterSidebar.hbs",
        "systems/pabellator/templates/sheets/character/CombatStats.hbs",
        "systems/pabellator/templates/sheets/character/SkillRow.hbs",
        "systems/pabellator/templates/sheets/character/Skills.hbs",
        "systems/pabellator/templates/sheets/character/inventory/Equipment.hbs",
        "systems/pabellator/templates/sheets/character/inventory/Inventory.hbs",
        "systems/pabellator/templates/sheets/character/inventory/Miscellaneous.hbs",
        "systems/pabellator/templates/sheets/character/inventory/Weapons.hbs",
        "systems/pabellator/templates/sheets/weapon/WeaponPropertiesGrid.hbs",
        "systems/pabellator/templates/sheets/weapon/WeaponPropertiesOverrides.hbs",
    ];
    return foundry.applications.handlebars.loadTemplates(templatePaths);
}
function registerHandlebarsHelpers() {
    Handlebars.registerHelper("equals", (v1, v2) => v1 === v2);
    Handlebars.registerHelper("contains", (element, search) => element.includes(search));
    Handlebars.registerHelper("isGreater", (p1, p2) => p1 > p2);
    Handlebars.registerHelper("isEqualOrGreater", (p1, p2) => p1 >= p2);
    Handlebars.registerHelper("ifOR", (conditional1, conditional2) => conditional1 || conditional2);
    Handlebars.registerHelper("doLog", (value) => console.log(value));
    Handlebars.registerHelper("toBoolean", (string) => string === "true");
    Handlebars.registerHelper("for", (from, to, increment, content) => {
        let result = "";
        for (let i = from; i <= to; i += increment) {
            result += content.fn(i);
        }
        return result;
    });
    Handlebars.registerHelper("times", (n, content) => {
        let result = "";
        for (let i = 0; i < n; i++) {
            result += content.fn(i);
        }
        return result;
    });
    Handlebars.registerHelper("notEmpty", (value) => {
        if (value == 0 || value == "0") {
            return true;
        }
        if (value == null || value == "") {
            return false;
        }
        return true;
    });
}