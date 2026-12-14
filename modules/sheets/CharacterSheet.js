import {GetAdvantageMode, GetBaseRollDice} from "../utils.js";

export class CharacterSheet extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.sheets.ActorSheetV2) {
    sheetContext = {};
    isEditing = false;
    previousIsEditing = false;
    isShowingTokenImage = false;
    previousIsShowingTokenImage = false;
    isEditingBiography = false;
    temporaryMaximum = 0;
    static CHANGE_ACTIONS = {
        updateHealth: CharacterSheet.#onHealthUpdate,
        updateItemField: CharacterSheet.#onUpdateItemField,
    }
    static DEFAULT_OPTIONS = {
        tag: "form",
        classes: [],
        actions: {
            toggleEditing: CharacterSheet.#onToggleEditing,
            changeLevel: CharacterSheet.#onChangeLevel,
            toggleShowTokenImage: CharacterSheet.#onToggleShowTokenImage,
            editImage: CharacterSheet.#onEditImage,
            grantMovement: CharacterSheet.#onGrantMovement,
            rollInitiative: CharacterSheet.#onRollInitiative,
            deathProgress: CharacterSheet.#onDeathProgress,
            rollAttribute: CharacterSheet.#onRollAttribute,
            rollSkill: CharacterSheet.#onRollSkill,
            skillLevel: CharacterSheet.#onSkillLevel,
            weaponAttack: CharacterSheet.#onWeaponAttack,
            increaseItemQuantity: CharacterSheet.#onIncreaseItemQuantity,
            decreaseItemQuantity: CharacterSheet.#onDecreaseItemQuantity,
            toggleEquipItem: CharacterSheet.#onToggleEquipItem,
            viewItem: CharacterSheet.#onViewItem,
            removeItem: CharacterSheet.#onRemoveItem,
            editBiography: CharacterSheet.#onEditBiography,
        },
        form: {
            submitOnChange: true,
            closeOnSubmit: false,
        },
        position: {
            width: 1000
        },
        window: {
            resizable: false,
        }
    }
    static TABS = {
        primary: {
            tabs: [
                { id: "attributes", icon: "fa-solid fa-user", label: "PABELLATOR.sheets.character.tabs.attributes" },
                { id: "inventory", icon: "fa-solid fa-backpack", label: "PABELLATOR.sheets.character.tabs.inventory" },
                { id: "biography", icon: "fa-solid fa-book-open", label: "PABELLATOR.sheets.character.tabs.biography" },
            ],
            initial: "attributes"
        }
    }
    static PARTS = {
        editToggle: { template: "systems/pabellator/templates/components/EditToggle.hbs" },
        header: { template: "systems/pabellator/templates/sheets/character/CharacterHeader.hbs" },
        character: {
            template: "systems/pabellator/templates/sheets/character/Character.hbs",
            scrollable: [""], // empty-string if it is the root otherwise the class of a child (example: ".character-main")
        },
    }
    get title() {
        return this.actor.name;
    }
    _configureRenderOptions(options) {
        super._configureRenderOptions(options);
        options.parts = ["editToggle", "header", "character"];
    }
    async _prepareContext(options) {
        const baseData = await super._prepareContext(options);
        this.temporaryMaximum = Math.max(this.temporaryMaximum, baseData.document.system.health.temporary);
        const context = {
            isOwner: baseData.document.isOwner,
            editable: baseData.editable,
            isEditing: baseData.editable ? this.isEditing : false,
            previousIsEditing: this.previousIsEditing,
            isShowingTokenImage: this.isShowingTokenImage,
            previousIsShowingTokenImage: this.previousIsShowingTokenImage,
            isEditingBiography: this.isEditingBiography,
            actor: baseData.document,
            config: CONFIG.PABELLATOR,
            isGM: baseData.user.isGM,
            effects: baseData.document.effects,
            tabs: this._prepareTabs("primary"),
            character: {
                age: baseData.document.system.age,
                level: baseData.document.system.level,
                health: {
                    value: baseData.document.system.health.value,
                    maximum: baseData.document.system.health.maximum,
                    temporary: baseData.document.system.health.temporary,
                    temporaryMaximum: this.temporaryMaximum,
                    deathProgress: baseData.document.system.health.deathProgress,
                },
                encumbrance: {
                    value: this.#getItemsWeight(),
                    maximum: baseData.document.system.attributes.bodyStrength.value,
                },
                attributes: baseData.document.system.attributes,
                skills: baseData.document.system.skills,
                items: await this.#getInventory(baseData.document.items),
                armor: this.#getArmorValue(),
                initiativeBonus: this.#getInitiativeBonus(),
                movement: {
                    speed: baseData.document.system.movement.speed,
                    granted: baseData.document.system.movement.granted,
                },
                currencies: baseData.document.system.currencies,
            },
            enrichedBiography: await foundry.applications.ux.TextEditor.implementation.enrichHTML(baseData.document.system.biography, { async: true, relativeTo: baseData.document }),
        };
        this.sheetContext = context;
        console.log(context);
        return context;
    }
    async _onRender(context, options) {
        await super._onRender(context, options);
        const editToggle = this.element.querySelector(".edit-toggle");
        if (editToggle) {
            editToggle.dataset.editing = String(context.isEditing);
        }
        const imageToggle = this.element.querySelector(".character-image-toggle");
        if (imageToggle) {
            imageToggle.dataset.showingToken = String(context.isShowingTokenImage);
        }
    }
    async _postRender(context, options) {
        super._postRender(context, options);
        this.previousIsEditing = this.isEditing;
        this.previousIsShowingTokenImage = this.isShowingTokenImage;
    }
    _onChangeForm(formConfig, event) {
        const actionName = event.target?.dataset?.changeAction;
        if (actionName && actionName in this.constructor.CHANGE_ACTIONS) {
            event.stopPropagation();
            this.constructor.CHANGE_ACTIONS[actionName].call(this, event, event.target);
            return;
        }
        super._onChangeForm(formConfig, event);
    }
    _prepareSubmitData(event, form, formData) {
        if (event.type === "change" && event.target === this.element.querySelector("prose-mirror")) {
            this.isEditingBiography = false;
        }
        return super._prepareSubmitData(event, form, formData);
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onToggleEditing(event, target) {
        this.isEditing = !this.isEditing;
        await this.render();
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onChangeLevel(event, target) {
        const currentLevel = this.document.system.level;
        const currentMaximumHealth = this.document.system.health.maximum;
        const currentHealthValue = this.document.system.health.value;
        const healthGainsByLevel = foundry.utils.deepClone(
          this.document._source.system.healthGainsByLevel ?? {}
        );

        const dialogContent = `
    <form class="level-change-form" style="display: flex; flex-direction: column; gap: 0.75rem;">
      <div class="form-group">
        <label>Neues Level (Aktuell: ${currentLevel})</label>
        <div class="form-fields">
          <input type="number" name="targetLevel" value="${currentLevel + 1}" min="1" step="1" />
        </div>
      </div>

      <div class="form-group" data-health-gain-group>
        <label>Zusätzliche maximale Leben</label>
        <div class="form-fields" style="display: flex; gap: 0.4rem;">
          <input type="number" name="healthGain" value="0" min="0" step="1" />
          <button type="button" data-action="rollLevelHealth" style="flex: 0 0 auto;">
            <i class="fa-solid fa-dice-d8"></i> Würfeln
          </button>
        </div>
      </div>
    </form>
  `;

        await foundry.applications.api.DialogV2.prompt({
            window: { title: `Level anpassen: ${this.document.name}` },
            content: dialogContent,

            // Live-Logik im geöffneten Dialog (Bereich ein-/ausblenden & Würfel-Button)
            render: (event, dialog) => {
                const element = dialog.element;
                const targetLevelInput = element.querySelector('input[name="targetLevel"]');
                const healthGainGroup = element.querySelector("[data-health-gain-group]");
                const healthGainInput = element.querySelector('input[name="healthGain"]');
                const rollButton = element.querySelector('button[data-action="rollLevelHealth"]');

                const updateVisibility = () => {
                    const targetLevel = Number(targetLevelInput.value);
                    const isLevelUp = targetLevel > currentLevel;
                    healthGainGroup.style.display = isLevelUp ? "flex" : "none";
                };

                targetLevelInput.addEventListener("input", updateVisibility);
                updateVisibility();

                rollButton.addEventListener("click", async () => {
                    const targetLevel = Number(targetLevelInput.value);
                    const levelDifference = targetLevel - currentLevel;
                    if (levelDifference <= 0) return;

                    const roll = await new Roll(`${levelDifference}d8`).evaluate();
                    await roll.toMessage({
                        speaker: ChatMessage.getSpeaker({ actor: this.document }),
                        flavor: `${this.document.name} — Trefferpunkte für Level ${targetLevel}`
                    });

                    healthGainInput.value = roll.total;
                });
            },

            // Auswertung beim Bestätigen des Dialogs
            ok: {
                label: "Bestätigen",
                callback: async (event, button) => {
                    const targetLevel = Math.max(1, Math.floor(Number(button.form.elements.targetLevel.value)));
                    if (targetLevel === currentLevel) return;

                    let nextMaximumHealth = currentMaximumHealth;
                    let nextHealthValue = currentHealthValue;
                    const updateData = {
                        "system.level": targetLevel
                    };

                    // FALL A: AUFLEVELN
                    if (targetLevel > currentLevel) {
                        const levelDifference = targetLevel - currentLevel;
                        const totalHealthGain = Math.max(0, Math.floor(Number(button.form.elements.healthGain.value)));

                        // Gewinn gleichmäßig auf die aufgestiegenen Level aufteilen (bei +1 Level ist es 1:1 der Wert)
                        const baseGainPerLevel = Math.floor(totalHealthGain / levelDifference);
                        let remainder = totalHealthGain % levelDifference;

                        for (let level = currentLevel + 1; level <= targetLevel; level++) {
                            const gainForThisLevel = baseGainPerLevel + (remainder > 0 ? 1 : 0);
                            if (remainder > 0) remainder--;
                            updateData[`system.healthGainsByLevel.${level}`] = gainForThisLevel;
                        }

                        nextMaximumHealth += totalHealthGain;
                        nextHealthValue += totalHealthGain;
                    }

                    // FALL B: RUNTERLEVELN
                    if (targetLevel < currentLevel) {
                        let totalHealthLoss = 0;

                        for (let level = currentLevel; level > targetLevel; level--) {
                            totalHealthLoss += Number(healthGainsByLevel[level] ?? 0);
                            updateData[`system.healthGainsByLevel.-=${level}`] = null;
                        }

                        nextMaximumHealth = Math.max(1, currentMaximumHealth - totalHealthLoss);
                        nextHealthValue = Math.min(nextHealthValue, nextMaximumHealth);
                    }

                    updateData["system.health.maximum"] = nextMaximumHealth;
                    updateData["system.health.value"] = nextHealthValue;

                    await this.document.update(updateData);
                }
            },
            rejectClose: false
        });
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onRollAttribute(event, target) {
        const attributeId = target.dataset.attributeId;
        const attribute = game.i18n.localize(`PABELLATOR.attributes.${attributeId}`);
        const labelParts = [game.i18n.format("PABELLATOR.checks.attributes", { attribute })];
        const advantageMode = GetAdvantageMode(event);
        const baseRoll = GetBaseRollDice(advantageMode);
        const advantageLabel = advantageMode !== "normal" ? game.i18n.localize(`PABELLATOR.advantageModes.${advantageMode}`) : "";
        if (advantageMode !== "normal") {
            labelParts.push(advantageLabel);
        }
        const label = labelParts.join(" | ");
        const formula = `${baseRoll} + @attributes.${attributeId}.modifier`;
        const roll = new Roll(formula, this.actor.getRollData());
        await roll.toMessage({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            flavor: label,
        });
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onRollSkill(event, target) {
        const skillId = target.dataset.skillId;
        const skill = game.i18n.localize(`PABELLATOR.skills.${skillId}`);
        const labelParts = [game.i18n.format("PABELLATOR.checks.skills", { skill })];
        const advantageMode = GetAdvantageMode(event);
        const baseRoll = GetBaseRollDice(advantageMode);
        const advantageLabel = advantageMode !== "normal" ? game.i18n.localize(`PABELLATOR.advantageModes.${advantageMode}`) : "";
        if (advantageMode !== "normal") {
            labelParts.push(advantageLabel);
        }
        const label = labelParts.join(" | ");
        const formula = `${baseRoll} + @skills.${skillId}.modifier`;
        const roll = new Roll(formula, this.actor.getRollData());
        await roll.toMessage({
            speaker: ChatMessage.getSpeaker({ actor: this.actor }),
            flavor: label,
        });
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onSkillLevel(event, target) {
        const { skillId, skillLevel } = target.dataset;
        const parsedSkillLevel = Number(skillLevel);
        const newSkillLevel = parsedSkillLevel === this.actor.system.skills[skillId].value ? parsedSkillLevel - 1 : parsedSkillLevel;
        this.actor.update({
            [`system.skills.${skillId}`]: newSkillLevel,
        });
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onToggleShowTokenImage(event, target) {
        this.isShowingTokenImage = !this.isShowingTokenImage;
        await this.render();
    }
    static async #onEditImage(event, target) {
        const fieldPath = target.dataset.edit;
        if (!fieldPath) {
            return;
        }
        const currentImage = foundry.utils.getProperty(this.actor, fieldPath);
        const filePicker = new foundry.applications.apps.FilePicker.implementation({
            type: "image",
            current: currentImage,
            callback: async (selectedPath) => {
                await this.actor.update({ [fieldPath]: selectedPath });
                if (fieldPath === "prototypeToken.texture.src") {
                    for (const scene of game.scenes) {
                        const linkedTokenUpdates = scene.tokens
                          .filter((tokenDocument) => tokenDocument.actorId === this.document.id && tokenDocument.actorLink)
                          .map((tokenDocument) => ({
                              _id: tokenDocument.id,
                              "texture.src": selectedPath
                          }));

                        if (linkedTokenUpdates.length > 0) {
                            await scene.updateEmbeddedDocuments("Token", linkedTokenUpdates);
                        }
                    }
                }
            }
        });

        await filePicker.browse();
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onGrantMovement(event, target) {
        this.actor.grantMovement();
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onRollInitiative(event, target) {
        const labelParts = [game.i18n.format("PABELLATOR.checks.initiative")];
        const advantageMode = GetAdvantageMode(event);
        const baseRoll = GetBaseRollDice(advantageMode);
        const advantageLabel = advantageMode !== "normal" ? game.i18n.localize(`PABELLATOR.advantageModes.${advantageMode}`) : "";
        if (advantageMode !== "normal") {
            labelParts.push(advantageLabel);
        }
        const label = labelParts.join(" | ");
        const formula = `${baseRoll} + ${this.#getInitiativeBonus()}`;
        const token = this.document.token ?? this.document.getActiveTokens()[0];
        const alreadyInCombat = Boolean(game.combat?.combatants.some((combatant) => token ? combatant.tokenId === token.id : combatant.actorId === this.document.id));
        await this.actor.rollInitiative({
            createCombatants: !alreadyInCombat,
            rerollInitiative: true,
            initiativeOptions: {
                formula,
                messageOptions: {
                    flavor: label,
                },
            },
        });
    }
    /**
     * @param {ChangeEvent} event   The originating change event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onHealthUpdate(event, target) {
        const pool = target.dataset.pool;
        let raw = target.value.trim();

        const { value, maximum, temporary } = this.actor.system.health;
        let nextValue = value;
        let nextTemporary = temporary;

        if (raw.startsWith("+") || raw.startsWith("-")) {
            const delta = Number(raw);
            if (Number.isNaN(delta)) {
                return;
            }
            if (delta < 0) {
                const damage = Math.abs(delta);
                const absorbedByTemporary = Math.min(temporary, damage);
                const remainingDamage = damage - absorbedByTemporary;

                nextTemporary = temporary - absorbedByTemporary;
                nextValue = Math.max(0, value - remainingDamage);
            } else if (pool === "temporary") {
                nextTemporary = temporary + delta;
            } else {
                nextValue = Math.min(maximum, value + delta);
            }
        } else {
            const exact = Number(raw);
            if (Number.isNaN(exact)) return;
            if (pool === "temporary") {
                nextTemporary = Math.max(0, exact);
            } else {
                nextValue = Math.min(Math.max(exact, 0), maximum);
            }
        }
        await this.actor.update({
            "system.health.value": nextValue,
            "system.health.temporary": nextTemporary
        });
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onDeathProgress(event, target) {
        const deathProgress = Number(target.dataset.value);
        const newDeathProgress = deathProgress === this.actor.system.health.deathProgress ? deathProgress - 1 : deathProgress;
        this.actor.update({
            ["system.health.deathProgress"]: newDeathProgress,
        });
    }


    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onWeaponAttack(event, target) {
        const itemId = target.dataset.itemId;
        const weapon = this.actor.items.get(itemId);
        if (!weapon || weapon.type !== "weapon") {
            return;
        }

        const advantageMode = GetAdvantageMode(event);

        // 2. Falls die Waffe aktive "manual"-Properties (z.B. Versatile) hat, kurz abfragen
        const manualPropertyKeys = Object.entries(weapon.system.properties)
          .filter(([propertyKey, propertyData]) =>
            propertyData?.enabled && CONFIG.PABELLATOR.weaponProperties[propertyKey]?.mode === "manual"
          )
          .map(([propertyKey]) => propertyKey);

        let manualChoice = null;

        if (manualPropertyKeys.length > 0) {
            const optionsHtml = [
                `<label style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;">
        <input type="radio" name="manualProperty" value="" checked />
        <span>Standard</span>
      </label>`,
                ...manualPropertyKeys.map(propertyKey => `
        <label style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;">
          <input type="radio" name="manualProperty" value="${propertyKey}" />
          <span>${game.i18n.localize(`PABELLATOR.sheets.weapon.properties.${propertyKey}`)}</span>
        </label>
      `)
            ].join("");

            const promptResult = await foundry.applications.api.DialogV2.prompt({
                window: { title: weapon.name },
                content: `<form>${optionsHtml}</form>`,
                ok: {
                    label: game.i18n.localize("Roll"),
                    callback: (promptEvent, button) =>
                      button.form.querySelector('input[name="manualProperty"]:checked')?.value || null
                },
                rejectClose: false
            });

            // Wenn der Dialog über das "X" geschlossen wurde -> abbrechen
            if (promptResult === undefined) {
                return;
            }
            manualChoice = promptResult;
        }
        // 3. Waffenangriff ausführen und im Chat posten
        await weapon.system.useWeapon({ advantageMode, manualChoice });
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onIncreaseItemQuantity(event, target) {
        const itemId = target.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (!item) {
            return;
        }
        await item.update({ "system.quantity": item.system.quantity + 1 });
    }/**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onUpdateItemField(event, target) {
        const { itemId, field } = target.dataset;
        const item = this.document.items.get(itemId);
        if (!item || !field) {
            return;
        }
        let value = target.value;
        if (target.type === "checkbox") {
            value = target.checked;
        }
        else if (target.type === "number") {
            value = Number(target.value);
        }
        await item.update({ [field]: value });
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onDecreaseItemQuantity(event, target) {
        const itemId = target.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (!item) {
            return;
        }
        await item.update({ "system.quantity": Math.max(item.system.quantity - 1, 0) });
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onToggleEquipItem(event, target) {
        const itemId = target.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (!item) {
            return;
        }
        await item.update({ "system.equipped": !item.system.equipped });
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onViewItem(event, target) {
        const itemId = target.dataset.itemId;
        const item = this.actor.items.get(itemId);
        if (!item) {
            return;
        }
        item.sheet.render(true);
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onRemoveItem(event, target) {
        const itemId = target.dataset.itemId;
        const item = this.document.items.get(itemId);
        if (!item) {
            return;
        }

      // Todo: localize
        const confirmed = await foundry.applications.api.DialogV2.confirm({
            window: { title: `Entfernen: ${item.name}` },
            content: `<p>Möchtest du <strong>${item.name}</strong> wirklich aus dem Inventar löschen?</p>`,
            rejectClose: false
        });

        if (!confirmed) {
            return;
        }

        await item.delete();
    }
    /**
     * @param {PointerEvent} event   The originating click event
     * @param {HTMLElement} target   The capturing HTML element that defined [data-action]
     */
    static async #onEditBiography(event, target) {
        this.isEditingBiography = true;
        await this.render();
    }

    async #getInventory(items) {
        const inventory = {
            weapons: [],
            equipment: [],
            miscellaneous: [],
        };
        for (const item of items) {
            if (item.type === "weapon") {
                item.attackRollBonusFormula = await item.system.GetAttackRollBonusFormula();
                item.damageRollFormula = await item.system.GetDamageRollFormula();
                inventory.weapons.push(item);
                continue;
            }
            if (item.type === "armor") {
                inventory.equipment.push(item);
                continue;
            }
            inventory.miscellaneous.push(item);
        }
        return inventory;
    }
    #getArmorValue(items) {
        let value = 10;
        for (const item of this.actor.items) {
            if (item.type === "armor" && item.system.equipped) {
                value += new Roll(item.system.bonus).evaluateSync().total;
            }
        }
        return value;
    }
    #getInitiativeBonus() {
        return 0;
    }
    #getItemsWeight() {
        let value = 0;
        for (const item of this.actor.items) {
            value += Number(item.system.weight);
        }
        return value;
    }
}
