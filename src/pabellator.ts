import "./combat.js";
import { PABELLATOR } from "./config";
import { CharacterSheet } from "./sheets/actors/CharacterSheet.js";
import { CharacterDataModel } from "./data-models/CharacterDataModel";
import { WeaponDataModel } from "./data-models/WeaponDataModel.js";
import { ArmorDataModel } from "./data-models/ArmorDataModel.js";
import { PaBellatorItem } from "./documents/PaBellatorItem.js";
import { PaBellatorActor } from "./documents/PaBellatorActor.js";
import { WeaponSheet } from "./sheets/items/WeaponSheet.js";
import { OrdinaryItemSheet } from "./sheets/items/OrdinaryItemSheet.js";
import { ArmorSheet } from "./sheets/items/ArmorSheet.js";
import { InitKeybinds } from "./keybinds.js";
import { InitSettings } from "./settings.js";
import { InitSpectatorCamera } from "./spectatorCamera.js";
import { OrdinaryItemDataModel } from "./data-models/OrdinaryItemDataModel.js";
import { PaBellatorTokenRuler } from "./PaBellatorTokenRuler.js";
import { SpeciesDataModel } from "./data-models/SpeciesDataModel.js";
import { SpeciesSheet } from "./sheets/items/SpeciesSheet.js";
import { MigrateItem } from "./utils/MigrateItem.js";

globalThis.pabellator = {
  config: PABELLATOR,
};

Hooks.once("init", async () => {
  console.log("PaBellator | Initializing Pen and Bellator System");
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
    loot: OrdinaryItemDataModel,
    ordinary: OrdinaryItemDataModel,
    species: SpeciesDataModel,
  };

  CONFIG.Token.rulerClass = PaBellatorTokenRuler;
  CONFIG.Combat.initiative = {
    formula: "1d20",
    decimals: 2,
  };

  foundry.applications.apps.DocumentSheetConfig.unregisterSheet(
    Actor,
    "core",
    foundry.appv1.sheets.ActorSheet,
  );
  foundry.applications.apps.DocumentSheetConfig.registerSheet(
    Actor,
    "pabellator",
    CharacterSheet,
    {
      types: ["character"],
      makeDefault: true,
      label: "PABELLATOR.SheetClassCharacter",
    },
  );

  foundry.applications.apps.DocumentSheetConfig.unregisterSheet(
    Item,
    "core",
    foundry.appv1.sheets.ActorSheet,
  );
  foundry.applications.apps.DocumentSheetConfig.registerSheet(
    Item,
    "pabellator",
    ArmorSheet,
    {
      types: ["armor"],
      makeDefault: true,
      label: "PABELLATOR.SheetClassArmor",
    },
  );
  foundry.applications.apps.DocumentSheetConfig.registerSheet(
    Item,
    "pabellator",
    WeaponSheet,
    {
      types: ["weapon"],
      makeDefault: true,
      label: "PABELLATOR.SheetClassWeapon",
    },
  );
  //foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, "pabellator", OrdinaryItemSheet, { types: ["loot"], makeDefault: true, label: "PABELLATOR.SheetClassLoot" });
  foundry.applications.apps.DocumentSheetConfig.registerSheet(
    Item,
    "pabellator",
    OrdinaryItemSheet,
    {
      types: ["ordinary"],
      makeDefault: true,
      label: "PABELLATOR.SheetClassOrdinary",
    },
  );
  foundry.applications.apps.DocumentSheetConfig.registerSheet(
    Item,
    "pabellator",
    SpeciesSheet,
    {
      types: ["species"],
      makeDefault: true,
      label: "PABELLATOR.SheetClassSpecies",
    },
  );

  await preloadHandlebarsTemplates();
  registerHandlebarsHelpers();
});

Hooks.once("ready", async () => {
  InitSettings();
  InitSpectatorCamera();
  game.socket?.on("module.pabellator", (event) => {
    if (event === "toggle-combat-mode") {
      pabellator.spectatorCamera?.ToggleCombatMode();
    }
  });
  CONFIG.INITIALIZING = false;
  if (!game.user?.isGM) {
    return;
  }
  await MigrateItem("loot", "ordinary");
});

Hooks.once("babele.init", (babele) => {
  babele.setSystemTranslationsDir("lang/babele");
});

function preloadHandlebarsTemplates() {
  const templatePaths = [
    // "systems/pabellator/templates/partials/template.hbs",
    "systems/pabellator/templates/chat/WeaponAttackCard.hbs",
    "systems/pabellator/templates/components/AdvancementsProgressionTable.hbs",
    "systems/pabellator/templates/components/EditToggle.hbs",
    "systems/pabellator/templates/components/HtmlEditor.hbs",
    "systems/pabellator/templates/components/ItemSlot.hbs",
    "systems/pabellator/templates/components/Progressbar.hbs",
    "systems/pabellator/templates/components/TabNavigation.hbs",
    "systems/pabellator/templates/dialogs/item-selector/ItemSelectorItem.hbs",
    "systems/pabellator/templates/dialogs/item-selector/ItemSelectorPack.hbs",
    "systems/pabellator/templates/sheets/character/attributes/Attributes.hbs",
    "systems/pabellator/templates/sheets/character/attributes/SkillRow.hbs",
    "systems/pabellator/templates/sheets/character/attributes/Skills.hbs",
    "systems/pabellator/templates/sheets/character/biography/Biography.hbs",
    "systems/pabellator/templates/sheets/character/CharacterSidebar.hbs",
    "systems/pabellator/templates/sheets/character/CombatStats.hbs",
    "systems/pabellator/templates/sheets/character/inventory/Currencies.hbs",
    "systems/pabellator/templates/sheets/character/inventory/Equipment.hbs",
    "systems/pabellator/templates/sheets/character/inventory/Inventory.hbs",
    "systems/pabellator/templates/sheets/character/inventory/Miscellaneous.hbs",
    "systems/pabellator/templates/sheets/character/inventory/Weapons.hbs",
    "systems/pabellator/templates/sheets/weapon/WeaponPropertiesGrid.hbs",
    "systems/pabellator/templates/sheets/weapon/WeaponPropertiesOverrides.hbs",
    "systems/pabellator/templates/sheets/species/SpeciesDetails.hbs",
  ];
  return foundry.applications.handlebars.loadTemplates(templatePaths);
}
function registerHandlebarsHelpers() {
  Handlebars.registerHelper("equals", (v1, v2) => v1 === v2);
  Handlebars.registerHelper("contains", (element, search) =>
    element.includes(search),
  );
  Handlebars.registerHelper("isGreater", (p1, p2) => p1 > p2);
  Handlebars.registerHelper("isEqualOrGreater", (p1, p2) => p1 >= p2);
  Handlebars.registerHelper(
    "ifOR",
    (conditional1, conditional2) => conditional1 || conditional2,
  );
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
    return !(value == null || value == "");
  });
}
