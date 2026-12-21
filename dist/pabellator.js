Hooks.on("combatTurnChange", async (e, t, n) => {
	let r = e.combatants.get(t.combatantId)?.actor;
	r?.system?.movement?.granted > 0 && await r.update({ "system.movement.granted": 0 });
	let i = e.combatants.get(n.combatantId)?.actor;
	i?.system?.movement?.granted > 0 && await i.update({ "system.movement.granted": 0 });
}), Hooks.on("deleteCombat", async (e) => {
	for (let t of e.combatants) t.actor?.system?.movement?.granted > 0 && await t.actor.update({ "system.movement.granted": 0 });
});
// src/config.ts
var e = {
	attributes: {
		willpower: { shortHand: "" },
		dexterity: { shortHand: "" },
		intelligence: { shortHand: "" },
		concentration: { shortHand: "" },
		bodyStrength: { shortHand: "" },
		charisma: { shortHand: "" },
		perception: { shortHand: "" },
		stamina: { shortHand: "" },
		luck: { shortHand: "" },
		fantasy: { shortHand: "" }
	},
	skills: {
		physical: {
			subcategories: { movement: {
				athletic: { shortHand: "" },
				acrobatic: { shortHand: "" },
				riding: { shortHand: "" },
				swimming: { shortHand: "" },
				climbing: { shortHand: "" },
				brawling: { shortHand: "" },
				throwing: { shortHand: "" },
				jumping: { shortHand: "" },
				balancing: { shortHand: "" }
			} },
			skills: {}
		},
		orientation: {
			subcategories: {},
			skills: {
				navigation: { shortHand: "" },
				localKnowledge: { shortHand: "" }
			}
		},
		social: {
			subcategories: {
				expression: {
					somatic: { shortHand: "" },
					singing: { shortHand: "" },
					presenting: { shortHand: "" },
					etiquette: { shortHand: "" }
				},
				interaction: {
					persuasion: { shortHand: "" },
					deception: { shortHand: "" },
					intimidation: { shortHand: "" },
					negotiation: { shortHand: "" },
					interrogation: { shortHand: "" },
					performance: { shortHand: "" }
				}
			},
			skills: {}
		},
		craftsmanship: {
			subcategories: {
				everyday: {
					cooking: { shortHand: "" },
					carving: { shortHand: "" },
					sewing: { shortHand: "" },
					mending: { shortHand: "" },
					cleaning: { shortHand: "" }
				},
				creativity: {
					art: { shortHand: "" },
					music: { shortHand: "" }
				},
				technic: {
					alchemy: { shortHand: "" },
					equipmentManufacturing: { shortHand: "" },
					woodworking: { shortHand: "" }
				},
				mastery: {
					forging: { shortHand: "" },
					weaponsmithing: { shortHand: "" },
					timberConstruction: { shortHand: "" },
					engineeringOfMachinery: { shortHand: "" },
					complexEquipmentManufacturing: { shortHand: "" },
					masteryOfAlchemy: { shortHand: "" }
				}
			},
			skills: {}
		},
		knowledge: {
			subcategories: {
				languages: {
					languages: { shortHand: "" },
					basicKnowledge: { shortHand: "" }
				},
				analysis: {
					investigation: { shortHand: "" },
					logic: { shortHand: "" },
					traceAnalysis: { shortHand: "" },
					natureStudies: { shortHand: "" },
					medicine: { shortHand: "" },
					occultism: { shortHand: "" },
					arcaneKnowledge: { shortHand: "" },
					religion: { shortHand: "" }
				},
				sciences: {
					history: { shortHand: "" },
					sciences: { shortHand: "" },
					legalStudies: { shortHand: "" },
					astronomy: { shortHand: "" },
					geology: { shortHand: "" },
					philosophy: { shortHand: "" }
				}
			},
			skills: {}
		},
		fighting: {
			subcategories: {
				tactics: {
					unarmedStyle: { shortHand: "" },
					shieldUse: { shortHand: "" },
					armedCloseQuartersCombat: { shortHand: "" },
					rangedCombat: { shortHand: "" }
				},
				warfare: {
					strategy: { shortHand: "" },
					tactics: { shortHand: "" },
					warfare: { shortHand: "" },
					siegecraft: { shortHand: "" }
				}
			},
			skills: {}
		},
		stealth: {
			subcategories: {},
			skills: {
				shadowing: { shortHand: "" },
				hiding: { shortHand: "" },
				disguising: { shortHand: "" },
				pickpocketing: { shortHand: "" },
				pickingLocks: { shortHand: "" },
				untying: { shortHand: "" },
				trapLore: { shortHand: "" },
				forgery: { shortHand: "" }
			}
		},
		elementalMagic: {
			subcategories: {
				earthMagic: {
					crystalMagic: { shortHand: "" },
					sedimentMagic: { shortHand: "" }
				},
				airMagic: { soundMagic: { shortHand: "" } },
				fireMagic: { explosionMagic: { shortHand: "" } },
				waterMagic: { iceMagic: { shortHand: "" } },
				lightningMagic: { electrokinesis: { shortHand: "" } }
			},
			skills: {
				earthMagic: { shortHand: "" },
				airMagic: { shortHand: "" },
				fireMagic: { shortHand: "" },
				waterMagic: { shortHand: "" },
				lightningMagic: { shortHand: "" }
			}
		},
		abstractArcana: {
			subcategories: {
				poisonMagic: { acidMagic: { shortHand: "" } },
				lifeMagic: {
					natureMagic: { shortHand: "" },
					healingMagic: { shortHand: "" },
					deathMagic: { shortHand: "" },
					soulMagic: { shortHand: "" },
					bloodMagic: { shortHand: "" }
				},
				mindMagic: {
					illusionMagic: { shortHand: "" },
					dreamMagic: { shortHand: "" }
				}
			},
			skills: {
				sacredMagic: { shortHand: "" },
				shadowMagic: { shortHand: "" },
				lightMagic: { shortHand: "" },
				gravityMagic: { shortHand: "" },
				dimensionMagic: { shortHand: "" },
				timeMagic: { shortHand: "" },
				transformationMagic: { shortHand: "" },
				conjuration: { shortHand: "" },
				poisonMagic: { shortHand: "" },
				lifeMagic: { shortHand: "" },
				mindMagic: { shortHand: "" }
			}
		},
		metaMagic: {
			subcategories: {},
			skills: {
				runeMagic: { shortHand: "" },
				resonanceMagic: { shortHand: "" },
				antiMagic: { shortHand: "" }
			}
		},
		arcana: {
			subcategories: {},
			skills: {
				spellcraft: { shortHand: "" },
				ritualMagic: { shortHand: "" },
				magicalAnalysis: { shortHand: "" }
			}
		},
		specializedSkills: {
			subcategories: {},
			skills: {
				highLevelDiplomacy: { shortHand: "" },
				espionage: { shortHand: "" },
				cryptography: { shortHand: "" },
				monsterLore: { shortHand: "" },
				artifactLore: { shortHand: "" }
			}
		}
	},
	skillBonuses: [
		{
			bonus: 0,
			cost: 0
		},
		{
			bonus: 2,
			cost: 20
		},
		{
			bonus: 4,
			cost: 30
		},
		{
			bonus: 6,
			cost: 40
		},
		{
			bonus: 8,
			cost: 50
		},
		{
			bonus: 10,
			cost: 60
		}
	],
	weaponProperties: {
		versatile: {
			mode: "manual",
			overrides: [
				"damageRoll.diceAmount",
				"damageRoll.diceDenomination",
				"damageRoll.bonus",
				"damageRoll.type"
			]
		},
		thrown: {
			mode: "manual",
			overrides: [
				"attackRoll.attribute",
				"attackRoll.skill",
				"attackRoll.bonus"
			]
		},
		finesse: {
			mode: "best",
			overrides: [
				"attackRoll.attribute",
				"attackRoll.skill",
				"attackRoll.bonus"
			]
		}
	},
	attackRollAttributes: ["bodyStrength", "dexterity"],
	attackRollSkills: [
		"unarmedStyle",
		"shieldUse",
		"armedCloseQuartersCombat",
		"rangedCombat"
	],
	damageTypes: [
		"slashing",
		"bludgeoning",
		"piercing"
	],
	currencies: {
		gold: { icon: "systems/pabellator/icons/currency/GoldCoins.webp" },
		silver: { icon: "systems/pabellator/icons/currency/SilverCoins.webp" },
		copper: { icon: "systems/pabellator/icons/currency/CopperCoins.webp" }
	},
	equipmentSlotTypes: [
		"finger",
		"hand",
		"body",
		"head"
	],
	creatureTypes: [
		"humanoid",
		"beast",
		"monster"
	]
}, t = class e extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.api.ApplicationV2) {
	isEditing = !1;
	previousIsEditing = !1;
	constructor(e = {}) {
		super(e), this.advancement = e.advancement;
	}
	get item() {
		return this.advancement.item;
	}
	get title() {
		return `${this.item?.name}: ${this.advancement.name}`;
	}
	static DEFAULT_OPTIONS = {
		tag: "form",
		form: {
			handler: e.#e,
			submitOnChange: !0,
			closeOnSubmit: !1
		},
		actions: { toggleEditing: e.#t },
		position: { width: 600 },
		window: { resizable: !0 }
	};
	static PARTS = {
		editToggle: { template: "systems/pabellator/templates/components/EditToggle.hbs" },
		header: { template: "systems/pabellator/templates/dialogs/advancements/AdvancementHeader.hbs" }
	};
	_configureRenderOptions(e) {
		super._configureRenderOptions(e), e.parts = ["editToggle", "header"];
	}
	async _prepareContext(e) {
		let t = this.item.canUserModify(game.user, "update");
		return {
			isOwner: this.item.isOwner,
			isGM: game.user.isGM,
			editable: t,
			isEditing: t ? this.isEditing : !1,
			previousIsEditing: this.previousIsEditing,
			config: CONFIG.PABELLATOR,
			advancement: this.advancement
		};
	}
	async _onRender(e, t) {
		await super._onRender(e, t);
		let n = this.element.querySelector(".edit-toggle");
		n && (n.dataset.editing = String(e.isEditing));
	}
	async _postRender(e, t) {
		super._postRender(e, t), this.previousIsEditing = this.isEditing;
	}
	static async #e(e, t, n) {
		await this.advancement.update(n.object);
	}
	static async #t(e, t) {
		this.isEditing = !this.isEditing, await this.render();
	}
}, { NumberField: n, StringField: r, DocumentIdField: i } = foundry.data.fields, a = class extends foundry.abstract.DataModel {
	static type = "base";
	static icon = null;
	static sheetClass = null;
	static defineSchema() {
		return {
			id: new i({ initial: () => foundry.utils.randomID() }),
			type: new r({
				required: !0,
				blank: !1,
				initial: this.type,
				choices: [this.type]
			}),
			name: new r({ initial: () => game.i18n.localize(`PABELLATOR.advancements.${this.type}`) }),
			level: new n({
				initial: 1,
				min: 1,
				integer: !0
			})
		};
	}
	get item() {
		return this.parent?.parent ?? null;
	}
	renderSheet() {
		let e = `advancement-sheet-${this.item?.uuid}-${this.id}`, t = Object.values(ui.windows).find((t) => t.id === e) ?? foundry.applications.instances.get(e);
		if (t) return t.render({ force: !0 });
		let n = new this.constructor.sheetClass({
			id: e,
			advancement: this
		});
		return n.render({ force: !0 }), n;
	}
	async update(e) {
		if (this.item) return this.item.update({ [`system.advancements.${this.id}`]: e });
	}
	async delete() {
		if (this.item) return this.item.update({ [`system.advancements.-=${this.id}`]: null });
	}
	toTableEntries() {
		return [{
			level: this.level,
			id: this.id,
			icon: this.constructor.icon,
			name: this.name,
			content: this._toTableHTML()
		}];
	}
	_toTableHTML() {
		return `<div class="advancement-name">${foundry.utils.escapeHTML(this.name)}</div>`;
	}
};
Hooks.on("updateItem", (e, n) => {
	if (n.system?.advancements) for (let n of foundry.applications.instances.values()) {
		if (!(n instanceof t) || n.item?.uuid !== e.uuid) continue;
		let r = e.system.advancements?.[n.advancement.id];
		r ? (n.advancement = r, n.render()) : n.close();
	}
}), Hooks.on("deleteItem", (e) => {
	for (let n of foundry.applications.instances.values()) n instanceof t && n.item?.uuid === e.uuid && n.close();
});
// src/applications/advancements/GrantItemsAdvancementSheet.js
var o = class e extends t {
	static DEFAULT_OPTIONS = {
		...super.DEFAULT_OPTIONS,
		actions: {
			...super.DEFAULT_OPTIONS.actions,
			addItem: e.#t,
			viewItem: e.#r,
			removeItem: e.#i
		}
	};
	static PARTS = {
		...super.PARTS,
		items: { template: "systems/pabellator/templates/dialogs/advancements/grant-items/GrantItemsTable.hbs" }
	};
	_configureRenderOptions(e) {
		super._configureRenderOptions(e), e.parts = [
			"editToggle",
			"header",
			"items"
		];
	}
	async _prepareContext(e) {
		return {
			...await super._prepareContext(e),
			items: await this.#e()
		};
	}
	async #e() {
		let e = Object.entries(this.advancement.items ?? {}).map(async ([e, t]) => {
			let n = await fromUuid(t.uuid);
			return {
				id: e,
				uuid: t.uuid,
				name: n?.name ?? game.i18n.localize("PABELLATOR.unknown-item"),
				icon: n?.img ?? "",
				quantity: t.quantity
			};
		});
		return Promise.all(e);
	}
	static async #t(e, t) {
		await new foundry.applications.api.DialogV2({
			window: { title: "Item hinzufügen" },
			content: "\n            <div class=\"form-group\">\n                <label>Item UUID</label>\n                <input type=\"text\" name=\"uuid\" placeholder=\"Item.UUID\" autofocus>\n            </div>\n        ",
			buttons: [{
				action: "confirm",
				label: "Hinzufügen",
				default: !0,
				callback: async (e, t, n) => {
					let r = n.element.querySelector("[name=\"uuid\"]").value.trim();
					r && (await fromUuid(r) instanceof Item ? await this.#n(r) : ui.notifications.warn("Unter dieser UUID wurde kein Item gefunden."));
				}
			}, {
				action: "cancel",
				label: "Abbrechen"
			}]
		}).render({ force: !0 });
	}
	async #n(e) {
		let t = {
			uuid: e,
			quantity: 1
		}, n = foundry.utils.randomID();
		await this.advancement.update({ [`items.${n}`]: t });
	}
	static async #r(e, t) {
		let n = t.dataset.itemUuid, r = await fromUuid(n);
		r instanceof Item ? r.sheet.render(!0) : ui.notifications.warn("Das referenzierte Item konnte nicht gefunden werden.");
	}
	static async #i(e, t) {
		let n = t.dataset.itemId, r = await fromUuid(this.advancement.items[n]?.uuid);
		await foundry.applications.api.DialogV2.confirm({
			window: { title: `Entfernen: ${r.name}` },
			content: `<p>Möchtest du <strong>${r.name}</strong> wirklich löschen?</p>`,
			rejectClose: !1
		}) && await this.advancement.update({ [`items.-=${n}`]: null });
	}
}, { NumberField: s, StringField: c, TypedObjectField: l, SchemaField: u } = foundry.data.fields, d = class extends a {
	static type = "grantItems";
	static icon = "systems/pabellator/icons/advancements/GrantItems.webp";
	static sheetClass = o;
	static defineSchema() {
		return {
			...super.defineSchema(),
			items: new l(new u({
				uuid: new c({ initial: "" }),
				quantity: new s({
					initial: 1,
					min: 1,
					integer: !0
				})
			}))
		};
	}
}, f = class extends o {
	static DEFAULT_OPTIONS = {
		...super.DEFAULT_OPTIONS,
		actions: { ...super.DEFAULT_OPTIONS.actions }
	};
	static PARTS = {
		...super.PARTS,
		choose: { template: "systems/pabellator/templates/dialogs/advancements/choose-items/ChooseItemsSettings.hbs" }
	};
	_configureRenderOptions(e) {
		super._configureRenderOptions(e), e.parts = [
			"editToggle",
			"header",
			"choose",
			"items"
		];
	}
}, { NumberField: p } = foundry.data.fields, m = class extends d {
	static type = "chooseItems";
	static icon = "systems/pabellator/icons/advancements/ChooseItems.webp";
	static sheetClass = f;
	static defineSchema() {
		return {
			...super.defineSchema(),
			selectionCount: new p({
				initial: 1,
				min: 1,
				integer: !0
			})
		};
	}
}, h = class extends foundry.data.fields.StringField {
	constructor(e = {}) {
		super({
			required: !1,
			blank: !0,
			initial: "",
			trim: !0,
			allowRolls: !0,
			...e
		});
	}
	static get _defaults() {
		return foundry.utils.mergeObject(super._defaults, { allowRolls: !0 });
	}
	_validateType(e) {
		if (super._validateType(e), e) {
			if (!Roll.validate(e)) throw new foundry.data.validation.DataModelValidationError(`Invalid Roll-formula: "${e}"`);
			if (!this.options.allowRolls && !new Roll(e).isDeterministic) throw new foundry.data.validation.DataModelValidationError(`Rolls are not allowed in this field: "${e}"`);
		}
	}
}, { NumberField: g } = foundry.data.fields, _ = class extends foundry.abstract.DataModel {
	static defineSchema() {
		return {
			diceAmount: new g({
				integer: !0,
				nullable: !0,
				initial: 0
			}),
			diceDenomination: new g({
				integer: !0,
				nullable: !0,
				initial: null,
				choices: {
					2: "d2",
					4: "d4",
					6: "d6",
					8: "d8",
					10: "d10",
					12: "d12",
					20: "d20"
				}
			}),
			bonus: new h()
		};
	}
	get formula() {
		let e = [];
		return this.diceAmount > 0 && this.diceDenomination > 0 && e.push(`${this.diceAmount}d${this.diceDenomination}`), this.bonus && e.push(this.bonus), e.join(" + ") || "0";
	}
	toRoll(e = null) {
		let t = e ?? this.parent?.actor?.getRollData() ?? this.parent?.getRollData() ?? {};
		return new Roll(this.formula, t);
	}
}, { EmbeddedDataField: v } = foundry.data.fields, ee = class extends v {
	constructor(e = {}, t = {}) {
		let n = Object.keys(e).length > 0 ? class extends _ {
			static defineSchema() {
				return {
					...super.defineSchema(),
					...e
				};
			}
		} : _;
		super(n, t);
	}
};
// src/mixins/ChangeActionsMixin.ts
function y(e) {
	class t extends e {
		static CHANGE_ACTIONS = {};
		constructor(...e) {
			super(...e);
		}
		_onChangeForm(e, t) {
			let n = t.target, r = n?.dataset?.changeAction, i = this.constructor;
			n && r && r in i.CHANGE_ACTIONS ? (t.stopPropagation(), i.CHANGE_ACTIONS[r].call(this, t, n)) : super._onChangeForm(e, t);
		}
	}
	return t;
}
// src/applications/advancements/ScaleValueAdvancementSheet.js
var b = class e extends y(t) {
	static CHANGE_ACTIONS = { updateScalingLevel: this.#n };
	static DEFAULT_OPTIONS = {
		...super.DEFAULT_OPTIONS,
		actions: {
			...super.DEFAULT_OPTIONS.actions,
			addScaling: e.#e,
			removeScaling: e.#t
		}
	};
	static PARTS = {
		...super.PARTS,
		header: { template: "systems/pabellator/templates/dialogs/advancements/scale-value/ScaleValueHeader.hbs" },
		scaling: { template: "systems/pabellator/templates/dialogs/advancements/scale-value/ScaleValueScalingTable.hbs" }
	};
	_configureRenderOptions(e) {
		super._configureRenderOptions(e), e.parts = [
			"editToggle",
			"header",
			"scaling"
		];
	}
	async _prepareContext(e) {
		return {
			...await super._prepareContext(e),
			diceDenominationOptions: _.schema.fields.diceDenomination.choices
		};
	}
	static async #e(e, t) {
		let n = Number(Object.keys(this.advancement.scaling)?.sort((e, t) => Number(t) - Number(e))?.[0] ?? 0) + 1;
		await this.advancement.update({ [`scaling.${n}`]: {
			diceAmount: null,
			diceDenomination: null,
			bonus: ""
		} });
	}
	static async #t(e, t) {
		let n = t.dataset.level;
		await this.advancement.update({ [`scaling.-=${n}`]: null });
	}
	static async #n(e, t) {
		let n = Number(t.dataset.level), r = Number(t.value), i = Math.trunc(r);
		if (i === n) return;
		if (!Number.isFinite(i) || i < 1) {
			ui.notifications.warn("Das Level muss mindestens 1 betragen."), t.value = n;
			return;
		}
		r !== i && (ui.notifications.info(`Das Level wurde auf ${i} abgerundet.`), t.value = i);
		let a = this.advancement.scaling;
		if (a[i]) {
			ui.notifications.warn("Für dieses Level existiert bereits ein Skalierungswert."), t.value = n;
			return;
		}
		let o = a[n].toObject();
		await this.advancement.update({
			[`scaling.-=${n}`]: null,
			[`scaling.${i}`]: o
		});
	}
}, { TypedObjectField: x } = foundry.data.fields, S = class extends a {
	static type = "scaleValue";
	static icon = "systems/pabellator/icons/advancements/ScaleValue.webp";
	static sheetClass = b;
	static defineSchema() {
		return {
			...super.defineSchema(),
			scaling: new x(new ee())
		};
	}
	toTableEntries() {
		let e = Object.keys(this.scaling);
		return e.length === 0 ? super.toTableEntries() : e.map((e) => ({
			level: Number(e),
			id: this.id,
			icon: this.constructor.icon,
			name: this.name,
			content: this._toTableHTML()
		}));
	}
}, C = Object.freeze({
	[d.type]: d,
	[m.type]: m,
	[S.type]: S
});
// src/utils/utils.js
function w(e) {
	return e <= 2 ? -4 : e <= 4 ? -3 : e <= 6 ? -2 : e <= 8 ? -1 : e <= 11 ? 0 : e <= 14 ? 1 : e <= 17 ? 2 : e <= 19 ? 3 : 4;
}
function T(e) {
	let t = {};
	return Object.keys(CONFIG.PABELLATOR.attributes).forEach((n) => {
		let r = Number(e[n] ?? 0);
		t[n] = {
			value: r,
			modifier: w(r)
		};
	}), t;
}
function E(e) {
	let t = {};
	return Object.values(CONFIG.PABELLATOR.skills).forEach((n) => {
		Object.values(n.subcategories).forEach((n) => {
			Object.keys(n).forEach((n) => {
				let r = Number(e[n] ?? 0);
				t[n] = {
					value: r,
					modifier: CONFIG.PABELLATOR.skillBonuses[r].bonus
				};
			});
		}), Object.keys(n.skills).forEach((n) => {
			let r = Number(e[n] ?? 0);
			t[n] = {
				value: r,
				modifier: CONFIG.PABELLATOR.skillBonuses[r].bonus
			};
		});
	}), t;
}
function D(e = "normal") {
	return e === "advantage" ? "2d20kh1" : e === "disadvantage" ? "2d20kl1" : "1d20";
}
function O(e) {
	let t = "normal";
	return e.altKey ? t = "advantage" : e.ctrlKey && (t = "disadvantage"), t;
}
function te(e) {
	if (!e) return [];
	let t = /* @__PURE__ */ new Map();
	for (let n of Object.values(e)) {
		if (!n?.type) continue;
		let e = C[n.type];
		if (!e || !(n instanceof e)) continue;
		let r = n.toTableEntries();
		for (let e of r) t.has(e.level) || t.set(e.level, []), t.get(e.level).push(e);
	}
	return Array.from(t, ([e, t]) => ({
		level: e,
		advancements: t
	})).sort((e, t) => e.level - t.level);
}
// src/applications/ItemSelectionDialog.js
var { ApplicationV2: ne, HandlebarsApplicationMixin: re } = foundry.applications.api, ie = class e extends re(ne) {
	static DEFAULT_OPTIONS = {
		id: "pa-bellator-item-selector",
		classes: ["pa-bellator", "item-selector-dialog"],
		tag: "div",
		window: { resizable: !0 },
		position: {
			width: 750,
			height: 550
		},
		actions: {
			cyclePackState: e.#e,
			selectPreview: e.#t,
			toggleCheckbox: e.#n,
			confirmSelection: e.#r
		}
	};
	static PARTS = {
		main: { template: "systems/pabellator/templates/dialogs/item-selector/ItemSelector.hbs" },
		footer: { template: "systems/pabellator/templates/dialogs/item-selector/ItemSelectorFooter.hbs" }
	};
	static async prompt(e = {}) {
		return new Promise((t) => {
			new this({
				...e,
				resolve: t
			}).render(!0);
		});
	}
	constructor(e = {}) {
		super(e), this.actor = e.actor, this.itemType = e.itemType, this.multiSelect = e.multiSelect ?? !1, this.maxSelections = this.multiSelect ? e.maxSelections ?? 1e400 : 1;
		let t = this.multiSelect && Number.isFinite(this.maxSelections);
		this.exactSelections = t ? !!e.exactSelections : !1, this.descriptionField = e.descriptionField ?? "system.description", this._resolve = e.resolve ?? (() => {}), this._resolved = !1, this.searchQuery = "", this.allItems = [], this.packs = [], this.selectedUuids = /* @__PURE__ */ new Set(), this.activePreviewUuid = null, this.enrichedDescription = "", this._isLoaded = !1, this._debouncedSearch = foundry.utils.debounce((e) => {
			this.searchQuery = e, this.render();
		}, 250);
	}
	get canConfirm() {
		let e = this.selectedUuids.size;
		return e === 0 ? !1 : this.exactSelections ? e === this.maxSelections : e <= this.maxSelections;
	}
	async _loadSources() {
		if (this._isLoaded) return;
		let e = game.items.filter((e) => e.type === this.itemType);
		if (e.length > 0) {
			this.packs.push({
				id: "world",
				label: "Welt",
				state: "normal"
			});
			for (let t of e) this.allItems.push({
				uuid: t.uuid,
				name: t.name,
				img: t.img,
				packId: "world",
				packLabel: "Welt"
			});
		}
		for (let e of game.packs.filter((e) => e.documentName === "Item")) {
			let t = (await e.getIndex({ fields: ["type", "img"] })).filter((e) => e.type === this.itemType);
			if (t.length > 0) {
				this.packs.push({
					id: e.collection,
					label: e.metadata.label,
					state: "normal"
				});
				for (let n of t) this.allItems.push({
					uuid: n.uuid,
					name: n.name,
					img: n.img,
					packId: e.collection,
					packLabel: e.metadata.label
				});
			}
		}
		this._isLoaded = !0;
	}
	async _prepareContext(e) {
		await this._loadSources();
		let t = new Map(this.packs.map((e) => [e.id, e.state])), n = {
			top: 0,
			normal: 1,
			bottom: 2
		}, r = this.selectedUuids.size >= this.maxSelections, i = this.allItems.filter((e) => t.get(e.packId) !== "hidden" && !(this.searchQuery && !e.name.toLowerCase().includes(this.searchQuery))), a = i.sort((e, r) => {
			let i = n[t.get(e.packId)] ?? 1, a = n[t.get(r.packId)] ?? 1;
			return i === a ? e.name.localeCompare(r.name, game.i18n.lang) : i - a;
		}).map((e) => {
			let t = this.selectedUuids.has(e.uuid);
			return {
				...e,
				isPreview: e.uuid === this.activePreviewUuid,
				isChecked: t,
				isDisabled: this.multiSelect && r && !t
			};
		}), o = i.find((e) => e.uuid === this.activePreviewUuid) ?? null;
		return {
			packs: this.packs,
			items: a,
			searchQuery: this.searchQuery,
			multiSelect: this.multiSelect,
			hasSelection: this.selectedUuids.size > 0,
			canConfirm: this.canConfirm,
			exactSelections: this.exactSelections,
			selectionCount: this.selectedUuids.size,
			maxSelections: Number.isFinite(this.maxSelections) ? this.maxSelections : null,
			limitReached: r,
			activeItem: o,
			enrichedDescription: this.enrichedDescription
		};
	}
	async _preRender(e, t) {
		await super._preRender(e, t);
		let n = document.activeElement;
		this._searchCursorState = n && n.matches("[data-search-input]") ? {
			start: n.selectionStart,
			end: n.selectionEnd
		} : null;
	}
	_onRender(e, t) {
		super._onRender(e, t);
		let n = this.element.querySelector("[data-search-input]");
		if (n && (n.addEventListener("input", (e) => {
			this._debouncedSearch(e.target.value);
		}), this._searchCursorState)) {
			let { start: e, end: t } = this._searchCursorState;
			this._searchCursorState = null, n.focus(), n.setSelectionRange(e, t);
		}
	}
	static #e(e, t) {
		let n = t.dataset.packId, r = this.packs.find((e) => e.id === n);
		if (!r) return;
		let i = [
			"normal",
			"top",
			"bottom",
			"hidden"
		];
		r.state = i[(i.indexOf(r.state) + 1) % i.length], this.render();
	}
	static async #t(e, t) {
		let n = t.dataset.itemUuid;
		if (!n || n === this.activePreviewUuid) return;
		this.activePreviewUuid = n, this.multiSelect || (this.selectedUuids.clear(), this.selectedUuids.add(n));
		let r = await fromUuid(n), i = foundry.utils.getProperty(r, this.descriptionField) ?? "";
		this.enrichedDescription = await foundry.applications.ux.TextEditor.implementation.enrichHTML(i, {
			async: !0,
			relativeTo: r
		}), this.render();
	}
	static #n(e, t) {
		e.stopPropagation();
		let n = t.dataset.itemUuid;
		if (n) {
			if (this.selectedUuids.has(n)) this.selectedUuids.delete(n);
			else {
				if (this.selectedUuids.size >= this.maxSelections) {
					ui.notifications.warn(`Du kannst maximal ${this.maxSelections} Einträge auswählen.`), t.checked = !1;
					return;
				}
				this.selectedUuids.add(n);
			}
			this.render();
		}
	}
	static async #r(e, t) {
		if (!this.canConfirm) return;
		let n = [];
		for (let e of this.selectedUuids) {
			let t = await fromUuid(e);
			t && n.push(t);
		}
		this._resolved = !0, this._resolve(this.multiSelect ? n : n[0] ?? null), this.close();
	}
	async close(e = {}) {
		return this._resolved || (this._resolved = !0, this._resolve(null)), super.close(e);
	}
}, { HandlebarsApplicationMixin: ae } = foundry.applications.api, { ActorSheetV2: oe } = foundry.applications.sheets, se = class e extends y(ae(oe)) {
	sheetContext = {};
	isEditing = !1;
	previousIsEditing = !1;
	isShowingTokenImage = !1;
	previousIsShowingTokenImage = !1;
	isEditingBiography = !1;
	temporaryMaximum = 0;
	static CHANGE_ACTIONS = {
		updateHealth: e.#u,
		updateItemField: e.#m
	};
	static DEFAULT_OPTIONS = {
		tag: "form",
		classes: [],
		actions: {
			toggleEditing: e.#e,
			selectSpecies: e.#t,
			changeLevel: e.#n,
			toggleShowTokenImage: e.#o,
			editImage: e.#s,
			grantMovement: e.#c,
			rollInitiative: e.#l,
			deathProgress: e.#d,
			rollAttribute: e.#r,
			rollSkill: e.#i,
			skillLevel: e.#a,
			weaponAttack: e.#f,
			increaseItemQuantity: e.#p,
			decreaseItemQuantity: e.#h,
			toggleEquipItem: e.#g,
			viewItem: e.#_,
			removeItem: e.#v,
			editBiography: e.#y
		},
		form: {
			submitOnChange: !0,
			closeOnSubmit: !1
		},
		position: { width: 1e3 },
		window: { resizable: !1 }
	};
	static TABS = { primary: {
		tabs: [
			{
				id: "attributes",
				icon: "fa-solid fa-user",
				label: "PABELLATOR.sheets.character.tabs.attributes"
			},
			{
				id: "inventory",
				icon: "fa-solid fa-backpack",
				label: "PABELLATOR.sheets.character.tabs.inventory"
			},
			{
				id: "biography",
				icon: "fa-solid fa-book-open",
				label: "PABELLATOR.sheets.character.tabs.biography"
			}
		],
		initial: "attributes"
	} };
	static PARTS = {
		editToggle: { template: "systems/pabellator/templates/components/EditToggle.hbs" },
		header: { template: "systems/pabellator/templates/sheets/character/CharacterHeader.hbs" },
		character: {
			template: "systems/pabellator/templates/sheets/character/Character.hbs",
			scrollable: [""]
		}
	};
	get title() {
		return this.actor.name;
	}
	_configureRenderOptions(e) {
		super._configureRenderOptions(e), e.parts = [
			"editToggle",
			"header",
			"character"
		];
	}
	async _prepareContext(e) {
		let t = await super._prepareContext(e);
		this.temporaryMaximum = Math.max(this.temporaryMaximum, t.document.system.health.temporary);
		let n = {
			isOwner: t.document.isOwner,
			editable: t.editable,
			isEditing: t.editable ? this.isEditing : !1,
			previousIsEditing: this.previousIsEditing,
			isShowingTokenImage: this.isShowingTokenImage,
			previousIsShowingTokenImage: this.previousIsShowingTokenImage,
			isEditingBiography: this.isEditingBiography,
			actor: t.document,
			config: CONFIG.PABELLATOR,
			isGM: t.user.isGM,
			effects: t.document.effects,
			tabs: this._prepareTabs("primary"),
			character: {
				age: t.document.system.age,
				level: t.document.system.level,
				species: t.document.items.find((e) => e.type === "species"),
				health: {
					value: t.document.system.health.value,
					maximum: t.document.system.health.maximum,
					temporary: t.document.system.health.temporary,
					temporaryMaximum: this.temporaryMaximum,
					deathProgress: t.document.system.health.deathProgress
				},
				encumbrance: {
					value: this.#C(),
					maximum: t.document.system.attributes.bodyStrength.value
				},
				attributes: t.document.system.attributes,
				skills: t.document.system.skills,
				items: await this.#b(t.document.items),
				armor: this.#x(),
				initiativeBonus: this.#S(),
				movement: {
					speed: t.document.system.movement.speed,
					granted: t.document.system.movement.granted
				},
				currencies: t.document.system.currencies
			},
			enrichedBiography: await foundry.applications.ux.TextEditor.implementation.enrichHTML(t.document.system.biography, {
				async: !0,
				relativeTo: t.document
			})
		};
		return this.sheetContext = n, n;
	}
	async _onRender(e, t) {
		await super._onRender(e, t);
		let n = this.element.querySelector(".edit-toggle");
		n && (n.dataset.editing = String(e.isEditing));
		let r = this.element.querySelector(".character-image-toggle");
		r && (r.dataset.showingToken = String(e.isShowingTokenImage));
	}
	async _postRender(e, t) {
		super._postRender(e, t), this.previousIsEditing = this.isEditing, this.previousIsShowingTokenImage = this.isShowingTokenImage;
	}
	_prepareSubmitData(e, t, n) {
		return e.type === "change" && e.target === this.element.querySelector("prose-mirror") && (this.isEditingBiography = !1), super._prepareSubmitData(e, t, n);
	}
	static async #e(e, t) {
		this.isEditing = !this.isEditing, await this.render();
	}
	static async #t(e, t) {
		let n = await ie.prompt({
			itemType: "species",
			window: { title: "Spezies wählen" }
		});
		n && await this.document.createEmbeddedDocuments("Item", [n.toObject()]);
	}
	static async #n(e, t) {
		let n = this.document.system.level, r = this.document.system.health.maximum, i = this.document.system.health.value, a = foundry.utils.deepClone(this.document._source.system.healthGainsByLevel ?? {}), o = `
    <form class="level-change-form" style="display: flex; flex-direction: column; gap: 0.75rem;">
      <div class="form-group">
        <label>Neues Level (Aktuell: ${n})</label>
        <div class="form-fields">
          <input type="number" name="targetLevel" value="${n + 1}" min="1" step="1" />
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
    </form>`;
		await foundry.applications.api.DialogV2.prompt({
			window: { title: `Level anpassen: ${this.document.name}` },
			content: o,
			render: (e, t) => {
				let r = t.element, i = r.querySelector("input[name=\"targetLevel\"]"), a = r.querySelector("[data-health-gain-group]"), o = r.querySelector("input[name=\"healthGain\"]"), s = r.querySelector("button[data-action=\"rollLevelHealth\"]"), c = () => {
					let e = Number(i.value) > n;
					a.style.display = e ? "flex" : "none";
				};
				i.addEventListener("input", c), c(), s.addEventListener("click", async () => {
					let e = Number(i.value), t = e - n;
					if (t <= 0) return;
					let r = await new Roll(`${t}d8`).evaluate();
					await r.toMessage({
						speaker: ChatMessage.getSpeaker({ actor: this.document }),
						flavor: `${this.document.name} — Trefferpunkte für Level ${e}`
					}), o.value = r.total;
				});
			},
			ok: {
				label: "Bestätigen",
				callback: async (e, t) => {
					let o = Math.max(1, Math.floor(Number(t.form.elements.targetLevel.value)));
					if (o === n) return;
					let s = r, c = i, l = { "system.level": o };
					if (o > n) {
						let e = o - n, r = Math.max(0, Math.floor(Number(t.form.elements.healthGain.value))), i = Math.floor(r / e), a = r % e;
						for (let e = n + 1; e <= o; e++) {
							let t = i + +(a > 0);
							a > 0 && a--, l[`system.healthGainsByLevel.${e}`] = t;
						}
						s += r, c += r;
					}
					if (o < n) {
						let e = 0;
						for (let t = n; t > o; t--) e += Number(a[t] ?? 0), l[`system.healthGainsByLevel.-=${t}`] = null;
						s = Math.max(1, r - e), c = Math.min(c, s);
					}
					l["system.health.maximum"] = s, l["system.health.value"] = c, await this.document.update(l);
				}
			},
			rejectClose: !1
		});
	}
	static async #r(e, t) {
		let n = t.dataset.attributeId, r = game.i18n.localize(`PABELLATOR.attributes.${n}`), i = [game.i18n.format("PABELLATOR.checks.attributes", { attribute: r })], a = O(e), o = D(a), s = a === "normal" ? "" : game.i18n.localize(`PABELLATOR.advantageModes.${a}`);
		a !== "normal" && i.push(s);
		let c = i.join(" | "), l = `${o} + @attributes.${n}.modifier`;
		await new Roll(l, this.actor.getRollData()).toMessage({
			speaker: ChatMessage.getSpeaker({ actor: this.actor }),
			flavor: c
		});
	}
	static async #i(e, t) {
		let n = t.dataset.skillId, r = game.i18n.localize(`PABELLATOR.skills.${n}`), i = [game.i18n.format("PABELLATOR.checks.skills", { skill: r })], a = O(e), o = D(a), s = a === "normal" ? "" : game.i18n.localize(`PABELLATOR.advantageModes.${a}`);
		a !== "normal" && i.push(s);
		let c = i.join(" | "), l = `${o} + @skills.${n}.modifier`;
		await new Roll(l, this.actor.getRollData()).toMessage({
			speaker: ChatMessage.getSpeaker({ actor: this.actor }),
			flavor: c
		});
	}
	static async #a(e, t) {
		let { skillId: n, skillLevel: r } = t.dataset, i = Number(r), a = i === this.actor.system.skills[n].value ? i - 1 : i;
		this.actor.update({ [`system.skills.${n}`]: a });
	}
	static async #o(e, t) {
		this.isShowingTokenImage = !this.isShowingTokenImage, await this.render();
	}
	static async #s(e, t) {
		let n = t.dataset.edit;
		if (!n) return;
		let r = foundry.utils.getProperty(this.actor, n);
		await new foundry.applications.apps.FilePicker.implementation({
			type: "image",
			current: r,
			callback: async (e) => {
				if (await this.actor.update({ [n]: e }), n === "prototypeToken.texture.src") for (let t of game.scenes) {
					let n = t.tokens.filter((e) => e.actorId === this.document.id && e.actorLink).map((t) => ({
						_id: t.id,
						"texture.src": e
					}));
					n.length > 0 && await t.updateEmbeddedDocuments("Token", n);
				}
			}
		}).browse();
	}
	static async #c(e, t) {
		this.actor.behavior.grantMovement();
	}
	static async #l(e, t) {
		let n = [game.i18n.format("PABELLATOR.checks.initiative")], r = O(e), i = D(r), a = r === "normal" ? "" : game.i18n.localize(`PABELLATOR.advantageModes.${r}`);
		r !== "normal" && n.push(a);
		let o = n.join(" | "), s = `${i} + ${this.#S()}`, c = this.document.token ?? this.document.getActiveTokens()[0], l = !!game.combat?.combatants.some((e) => c ? e.tokenId === c.id : e.actorId === this.document.id);
		await this.actor.rollInitiative({
			createCombatants: !l,
			rerollInitiative: !0,
			initiativeOptions: {
				formula: s,
				messageOptions: { flavor: o }
			}
		});
	}
	static async #u(e, t) {
		let n = t.dataset.pool, r = t.value.trim(), { value: i, maximum: a, temporary: o } = this.actor.system.health, s = i, c = o;
		if (r.startsWith("+") || r.startsWith("-")) {
			let e = Number(r);
			if (Number.isNaN(e)) return;
			if (e < 0) {
				let t = Math.abs(e), n = Math.min(o, t), r = t - n;
				c = o - n, s = Math.max(0, i - r);
			} else n === "temporary" ? c = o + e : s = Math.min(a, i + e);
		} else {
			let e = Number(r);
			if (Number.isNaN(e)) return;
			n === "temporary" ? c = Math.max(0, e) : s = Math.min(Math.max(e, 0), a);
		}
		await this.actor.update({
			"system.health.value": s,
			"system.health.temporary": c
		});
	}
	static async #d(e, t) {
		let n = Number(t.dataset.value), r = n === this.actor.system.health.deathProgress ? n - 1 : n;
		this.actor.update({ "system.health.deathProgress": r });
	}
	static async #f(e, t) {
		let n = t.dataset.itemId, r = this.actor.items.get(n);
		if (!r || r.type !== "weapon") return;
		let i = O(e), a = Object.entries(r.system.properties).filter(([e, t]) => t?.enabled && CONFIG.PABELLATOR.weaponProperties[e]?.mode === "manual").map(([e]) => e), o = null;
		if (a.length > 0) {
			let e = ["<label style=\"display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;\">\n       <input type=\"radio\" name=\"manualProperty\" value=\"\" checked />\n       <span>Standard</span>\n     </label>", ...a.map((e) => `
       <label style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem;">
         <input type="radio" name="manualProperty" value="${e}" />
         <span>${game.i18n.localize(`PABELLATOR.sheets.weapon.properties.${e}`)}</span>
       </label>
     `)].join(""), t = await foundry.applications.api.DialogV2.prompt({
				window: { title: r.name },
				content: `<form>${e}</form>`,
				ok: {
					label: game.i18n.localize("Roll"),
					callback: (e, t) => t.form.querySelector("input[name=\"manualProperty\"]:checked")?.value || null
				},
				rejectClose: !1
			});
			if (t === void 0) return;
			o = t;
		}
		await r.system.useWeapon({
			advantageMode: i,
			manualChoice: o
		});
	}
	static async #p(e, t) {
		let n = t.dataset.itemId, r = this.actor.items.get(n);
		r && await r.update({ "system.quantity": r.system.quantity + 1 });
	}
	static async #m(e, t) {
		let { itemId: n, field: r } = t.dataset, i = this.document.items.get(n);
		if (!i || !r) return;
		let a = t.value;
		t.type === "checkbox" ? a = t.checked : t.type === "number" && (a = Number(t.value)), await i.update({ [r]: a });
	}
	static async #h(e, t) {
		let n = t.dataset.itemId, r = this.actor.items.get(n);
		r && await r.update({ "system.quantity": Math.max(r.system.quantity - 1, 0) });
	}
	static async #g(e, t) {
		let n = t.dataset.itemId, r = this.actor.items.get(n);
		r && await r.update({ "system.equipped": !r.system.equipped });
	}
	static async #_(e, t) {
		let n = t.dataset.itemId, r = this.actor.items.get(n);
		r && r.sheet.render(!0);
	}
	static async #v(e, t) {
		let n = t.dataset.itemId, r = this.document.items.get(n);
		r && await foundry.applications.api.DialogV2.confirm({
			window: { title: `Entfernen: ${r.name}` },
			content: `<p>Möchtest du <strong>${r.name}</strong> wirklich aus dem Inventar löschen?</p>`,
			rejectClose: !1
		}) && await r.delete();
	}
	static async #y(e, t) {
		this.isEditingBiography = !0, await this.render();
	}
	async #b(e) {
		let t = {
			weapons: [],
			equipment: [],
			miscellaneous: []
		};
		for (let n of e) n.type === "weapon" ? (n.attackRollBonusFormula = await n.system.GetAttackRollBonusFormula(), n.damageRollFormula = await n.system.GetDamageRollFormula(), t.weapons.push(n)) : n.type === "armor" ? t.equipment.push(n) : n.type !== "species" && t.miscellaneous.push(n);
		return t;
	}
	#x(e) {
		let t = 10;
		for (let e of this.actor.items) e.type === "armor" && e.system.equipped && (t += new Roll(e.system.bonus).evaluateSync().total);
		return t;
	}
	#S() {
		return 0;
	}
	#C() {
		let e = 0;
		for (let t of this.actor.items) e += Number(t.system.weight ?? 0);
		return e;
	}
}, { HTMLField: ce, NumberField: k, SchemaField: le, StringField: A } = foundry.data.fields, j = class extends foundry.abstract.TypeDataModel {
	static defineSchema() {
		return {
			description: new ce({ initial: "" }),
			price: new le({
				value: new k({ initial: 0 }),
				currency: new A({ initial: () => Object.keys(CONFIG.PABELLATOR.currencies)[0] ?? null })
			}),
			weight: new k({ initial: 0 }),
			quantity: new k({
				integer: !0,
				min: 0,
				initial: 1
			})
		};
	}
}, { SchemaField: M, StringField: N, NumberField: P, BooleanField: F } = foundry.data.fields, I = class extends j {
	static defineSchema() {
		return {
			...super.defineSchema(),
			equipped: new F({ initial: !1 }),
			equipmentSlots: new M({
				type: new N({
					initial: "",
					blank: !0,
					choices: () => Object.fromEntries(CONFIG.PABELLATOR.equipmentSlots.map((e) => [e, `PABELLATOR.equipmentSlots.${e}`]))
				}),
				size: new P({ initial: 0 })
			})
		};
	}
}, { SchemaField: L, NumberField: R, TypedObjectField: z, HTMLField: B } = foundry.data.fields, V = class extends foundry.abstract.TypeDataModel {
	static defineSchema() {
		return {
			age: new R({
				integer: !0,
				initial: 20
			}),
			level: new R({
				integer: !0,
				initial: 1,
				min: 1
			}),
			health: new L({
				value: new R({
					integer: !0,
					initial: 8
				}),
				maximum: new R({
					integer: !0,
					initial: 8
				}),
				temporary: new R({
					integer: !0,
					initial: 0
				}),
				deathProgress: new R({
					integer: !0,
					initial: 0
				})
			}),
			healthGainsByLevel: new z(new R({ integer: !0 })),
			attributes: new z(new R({
				integer: !0,
				initial: 10
			})),
			skills: new z(new R({
				integer: !0,
				initial: 0
			})),
			movement: new L({ granted: new R({
				initial: 0,
				min: 0
			}) }),
			currencies: new z(new R({
				integer: !0,
				initial: 0
			})),
			biography: new B({ initial: "" })
		};
	}
	prepareDerivedData() {
		let e = this.parent.items.find((e) => e.type === "species"), t = Math.max(0, Number(e?.system?.movementRate ?? 6));
		this.movement.base = t, this.movement.speed = t, this.attributes = T(this.attributes), this.skills = E(this.skills);
	}
	getRollData() {
		return {
			level: this.level,
			attributes: this.attributes,
			skills: this.skills
		};
	}
	getSpeciesSlotCapacities() {
		return {
			hand: 2,
			body: 1,
			head: 1,
			finger: 5
		};
	}
	getEquipmentSlots() {
		let e = this.getSpeciesSlotCapacities(), t = {};
		for (let n of CONFIG.PABELLATOR.equipmentSlotTypes) t[n] = {
			label: `PABELLATOR.equipmentSlots.${n}`,
			max: e[n] ?? 0,
			used: 0,
			free: 0
		};
		for (let e of this.parent.items) {
			if (!(e.system instanceof I) || !e.system.equipped) continue;
			let { type: n, size: r } = e.system.equipmentSlots;
			n && t[n] && (t[n].used += r);
		}
		for (let e of Object.values(t)) e.free = e.max - e.used;
		return t;
	}
	canEquipItem(e) {
		if (!(e.system instanceof I)) return !1;
		if (e.system.equipped) return !0;
		let { type: t, size: n } = e.system.equipmentSlots;
		return !t || n <= 0 || (this.getEquipmentSlots()[t]?.free ?? 0) >= n;
	}
}, { StringField: H } = foundry.data.fields, U = class extends _ {
	static defineSchema() {
		return {
			...super.defineSchema(),
			type: new H({
				blank: !0,
				choices: () => Object.fromEntries(Object.values(CONFIG.PABELLATOR.damageTypes).map((e) => [e, `PABELLATOR.damageTypes.${e}`]))
			})
		};
	}
}, { EmbeddedDataField: W } = foundry.data.fields, ue = class extends W {
	constructor(e = {}, t = {}) {
		let n = Object.keys(e).length > 0 ? class extends U {
			static defineSchema() {
				return {
					...super.defineSchema(),
					...e
				};
			}
		} : U;
		super(n, t);
	}
}, { SchemaField: G, StringField: K, TypedObjectField: de, ObjectField: et, BooleanField: tt } = foundry.data.fields, nt = class extends I {
	static defineSchema() {
		return {
			...super.defineSchema(),
			attackRoll: new G({
				attribute: new K({
					initial: "",
					blank: !0,
					choices: () => ({
						"": "",
						...Object.fromEntries(CONFIG.PABELLATOR.attackRollAttributes.map((e) => [e, `PABELLATOR.attributes.${e}`]))
					})
				}),
				skill: new K({
					initial: "",
					blank: !0,
					choices: () => ({
						"": "",
						...Object.fromEntries(CONFIG.PABELLATOR.attackRollSkills.map((e) => [e, `PABELLATOR.skills.${e}`]))
					})
				}),
				bonus: new h({ initial: "" })
			}),
			damageRoll: new ue(),
			properties: new de(new G({
				enabled: new tt({ initial: !1 }),
				overrides: new et()
			}))
		};
	}
	prepareDerivedData() {
		for (let [e, t] of Object.entries(this.properties)) t?.enabled && CONFIG.PABELLATOR.weaponProperties[e]?.mode === "passive" && this.#e(this, e, t);
	}
	resolveAttackData(e = null) {
		let t = this.parent?.actor?.getRollData() ?? {}, n = {
			attackRoll: foundry.utils.deepClone(this.attackRoll),
			damageRoll: new U(this.damageRoll.toObject(), { parent: this.parent })
		}, r = Object.entries(CONFIG.PABELLATOR.weaponProperties).filter(([e, t]) => t.mode === "best" && this.properties[e]?.enabled).map(([e]) => [e, this.properties[e].overrides ?? {}]), i = this.#t(n.attackRoll, t), a = this.#n(n.damageRoll, t);
		for (let [e, o] of r) {
			let r = {
				attackRoll: foundry.utils.deepClone(n.attackRoll),
				damageRoll: new U(n.damageRoll.toObject(), { parent: this.parent })
			};
			this.#e(r, e, o);
			let s = this.#t(r.attackRoll, t);
			s > i && (i = s, n.attackRoll = r.attackRoll);
			let c = this.#n(r.damageRoll, t);
			c > a && (a = c, n.damageRoll = r.damageRoll);
		}
		let o = Array.isArray(e) ? e[0] : e;
		return o && CONFIG.PABELLATOR.weaponProperties[o]?.mode === "manual" && this.properties[o]?.enabled && this.#e(n, o, this.properties[o].overrides ?? {}), n;
	}
	async GetAttackRollBonusFormula() {
		try {
			let e = this.parent?.actor?.getRollData() ?? {}, { attackRoll: t } = this.resolveAttackData(), n = this.#r(t);
			return (await new Roll(n, e).evaluate()).formula;
		} catch (e) {
			return console.error("Fehler beim Erstellen des Attack Rolls:", e), "-";
		}
	}
	async GetDamageRollFormula() {
		let e = this.parent?.actor?.getRollData() ?? {};
		return (await this.resolveAttackData().damageRoll.toRoll(e).evaluate()).formula;
	}
	#e(e, t, n) {
		let r = CONFIG.PABELLATOR.weaponProperties[t]?.overrides ?? [], i = foundry.utils.flattenObject(n);
		for (let [t, n] of Object.entries(i)) n !== null && n !== "" && r.includes(t) && foundry.utils.setProperty(e, t, n);
	}
	#t(e, t) {
		let n = foundry.utils.getProperty(t, `attributes.${e.attribute}.modifier`) ?? 0, r = foundry.utils.getProperty(t, `skills.${e.skill}`) ?? 0, i = e.bonus || "0", a = String(i).replace(/(?<![@\w.])([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)+)/g, "@$1"), o = new Roll(a, t).evaluateSync({ maximize: !0 }).total;
		return Number(n) + Number(r) + o;
	}
	#n(e, t) {
		return e.toRoll(t).evaluateSync({ maximize: !0 }).total;
	}
	async rollAttack(e = []) {
		let t = this.parent.actor, n = t?.getRollData() ?? {}, { attackRoll: r } = this.resolveAttackData(e);
		return (await new Roll(`1d20 + ${this.#r(r)}`, n).evaluate()).toMessage({
			speaker: ChatMessage.getSpeaker({ actor: t }),
			flavor: `${this.parent.name} — ${game.i18n.localize("PABELLATOR.sheets.weapon.attackRollTitle")}`
		});
	}
	#r(e) {
		let t = [];
		if (e.attribute && t.push(`@attributes.${e.attribute}.modifier`), e.skill && t.push(`@skills.${e.skill}.modifier`), e.bonus) {
			let n = String(e.bonus).replace(/(?<![@\w.])([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)+)/g, "@$1");
			t.push(n);
		}
		let n = t.join(" + ").trim();
		return n === "" ? "0" : n;
	}
	async rollDamage(e = []) {
		let t = this.parent.actor, n = t?.getRollData() ?? {}, { damageRoll: r } = this.resolveAttackData(e), i = await r.toRoll(n).evaluate(), a = r.type ? ` (${game.i18n.localize(`PABELLATOR.damageTypes.${r.type}`)})` : "";
		return i.toMessage({
			speaker: ChatMessage.getSpeaker({ actor: t }),
			flavor: `${this.parent.name} — ${game.i18n.localize("PABELLATOR.sheets.weapon.damageRollTitle")}${a}`
		});
	}
	async useWeapon({ advantageMode: e = "normal", manualChoice: t = null } = {}) {
		let n = this.parent.actor, r = n?.getRollData() ?? {}, { attackRoll: i, damageRoll: a } = this.resolveAttackData(t), o = [D(e), this.#r(i)], s = await new Roll(o.join(" + "), r).evaluate(), c = await a.toRoll(r).evaluate(), l = Object.entries(this.properties).filter(([e, n]) => n?.enabled && (CONFIG.PABELLATOR.weaponProperties[e].mode !== "manual" || t === e)).map(([e]) => game.i18n.localize(`PABELLATOR.sheets.weapon.properties.${e}`)), u = a.type ? game.i18n.localize(`PABELLATOR.damageTypes.${a.type}`) : "", d = e === "normal" ? "" : game.i18n.localize(`PABELLATOR.advantageModes.${e}`), f = await s.render(), p = await c.render(), m = await foundry.applications.handlebars.renderTemplate("systems/pabellator/templates/chat/WeaponAttackCard.hbs", {
			weapon: this.parent,
			advantageLabel: d,
			damageTypeLabel: u,
			activePropertyLabels: l,
			attackRollHtml: f,
			damageRollHtml: p
		});
		return ChatMessage.create({
			speaker: ChatMessage.getSpeaker({ actor: n }),
			content: m,
			rolls: [s, c],
			sound: CONFIG.sounds.dice
		});
	}
}, rt = class extends I {
	static defineSchema() {
		return {
			...super.defineSchema(),
			bonus: new h({ allowRolls: !1 })
		};
	}
}, it = class {
	parentItem;
	constructor(e) {
		this.parentItem = e;
	}
	prepareDerivedData() {}
	async use(e = {}) {}
}, at = {}, ot = class extends Item {
	get behavior() {
		if (!this._behavior) {
			let e = at[this.type] ?? it;
			this._behavior = new e(this);
		}
		return this._behavior;
	}
	async _preCreate(e, t, n) {
		if (await super._preCreate(e, t, n) === !1) return !1;
		if (this.parent instanceof Actor) return this.parent.behavior.canAddItem(this);
	}
	prepareDerivedData() {
		super.prepareDerivedData(), this.behavior.prepareDerivedData();
	}
	async use(e = {}) {
		return this.behavior.use(e);
	}
}, q = class {
	parentActor;
	constructor(e) {
		this.parentActor = e;
	}
	prepareBaseData() {}
	prepareDerivedData() {}
	async canAddItem(e) {
		return !0;
	}
	_checkItemLimit(e, t, n, r) {
		if (e.type !== t) return !0;
		if (this.parentActor.items.filter((e) => e.type === t).length >= n) {
			let e = n === 0 ? `${this.parentActor.name} darf keine Items vom Typ "${t}" besitzen.` : `${this.parentActor.name} darf maximal ${n}x "${t}" besitzen.`;
			return ui.notifications?.warn(r ?? e), !1;
		}
		return !0;
	}
}, st = { character: class extends q {
	async canAddItem(e) {
		return this._checkItemLimit(e, "species", 1, `${this.parentActor.name} kann nur eine einzige Spezies haben.`);
	}
	async grantMovement(e = null) {
		let t = e ?? this.parentActor.system.movement.speed, n = this.parentActor.system.movement.granted || 0;
		await this.parentActor.update({ "system.movement.granted": n + t });
	}
} }, ct = class extends Actor {
	get behavior() {
		if (!this._behavior) {
			let e = st[this.type] ?? q;
			this._behavior = new e(this);
		}
		return this._behavior;
	}
	prepareBaseData() {
		super.prepareBaseData(), this.behavior.prepareBaseData();
	}
	prepareDerivedData() {
		super.prepareDerivedData(), this.behavior.prepareDerivedData();
	}
}, J = class e extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.sheets.ItemSheetV2) {
	isEditing = !1;
	previousIsEditing = !1;
	isEditingDescription = !1;
	static DEFAULT_OPTIONS = {
		tag: "form",
		classes: [],
		actions: {
			toggleEditing: e.#e,
			editDescription: e.#t
		},
		form: {
			submitOnChange: !0,
			closeOnSubmit: !1
		},
		position: { width: 600 },
		window: { resizable: !1 }
	};
	static PARTS = {
		editToggle: { template: "systems/pabellator/templates/components/EditToggle.hbs" },
		itemHeader: { template: "systems/pabellator/templates/sheets/item/ItemHeader.hbs" },
		itemDescription: { template: "systems/pabellator/templates/sheets/item/ItemDescription.hbs" }
	};
	get title() {
		return this.item.name;
	}
	_configureRenderOptions(e) {
		super._configureRenderOptions(e), e.parts = [
			"editToggle",
			"itemHeader",
			"itemDescription"
		];
	}
	async _prepareContext(e) {
		let t = await super._prepareContext(e);
		return {
			isOwner: t.document.isOwner,
			editable: t.editable,
			isEditing: t.editable ? this.isEditing : !1,
			previousIsEditing: this.previousIsEditing,
			isEditingDescription: this.isEditing ? this.isEditingDescription : !1,
			item: t.document,
			config: CONFIG.PABELLATOR,
			isGM: t.user.isGM,
			enrichedDescription: await foundry.applications.ux.TextEditor.implementation.enrichHTML(t.document.system.description, {
				async: !0,
				relativeTo: t.document
			})
		};
	}
	async _onRender(e, t) {
		await super._onRender(e, t);
		let n = this.element.querySelector(".edit-toggle");
		n && (n.dataset.editing = String(e.isEditing));
	}
	async _postRender(e, t) {
		super._postRender(e, t), this.previousIsEditing = this.isEditing;
	}
	_prepareSubmitData(e, t, n) {
		return e.type === "change" && e.target === this.element.querySelector("prose-mirror") && (this.isEditingDescription = !1), super._prepareSubmitData(e, t, n);
	}
	static async #e(e, t) {
		this.isEditing = !this.isEditing, await this.render();
	}
	static async #t(e, t) {
		this.isEditingDescription = !0, await this.render();
	}
}, lt = class e extends J {
	sheetContext = {};
	static DEFAULT_OPTIONS = {
		...super.DEFAULT_OPTIONS,
		actions: {
			attackRoll: e.#e,
			damageRoll: e.#t
		}
	};
	static PARTS = {
		...super.PARTS,
		weapon: { template: "systems/pabellator/templates/sheets/weapon/Weapon.hbs" },
		properties: { template: "systems/pabellator/templates/sheets/weapon/WeaponProperties.hbs" }
	};
	_configureRenderOptions(e) {
		super._configureRenderOptions(e), e.parts = [
			"editToggle",
			"itemHeader",
			"itemDescription",
			"weapon",
			"properties"
		];
	}
	async _prepareContext(e) {
		let t = await super._prepareContext(e), n = {
			...t,
			propertyGrid: Object.entries(CONFIG.PABELLATOR.weaponProperties).map(([e]) => ({
				key: e,
				label: `PABELLATOR.sheets.weapon.properties.${e}`,
				active: !!t.item.system.properties[e]?.enabled
			})),
			attackRollOptions: {
				attribute: this.#r("attackRoll.attribute").options,
				skill: this.#r("attackRoll.skill").options
			},
			damageRollOptions: {
				diceDenomination: this.#r("damageRoll.diceDenomination").options,
				type: this.#r("damageRoll.type").options
			}
		};
		return n.activePropertyOverrides = this.#i(n.propertyGrid, t.item.system.properties), this.sheetContext = n, n;
	}
	static async #e(e, t) {
		let n = await this.#n();
		n !== void 0 && await this.item.system.rollAttack(n);
	}
	static async #t(e, t) {
		let n = await this.#n();
		n !== void 0 && await this.item.system.rollDamage(n);
	}
	async #n() {
		let e = Object.keys(this.document.system.properties).filter((e) => CONFIG.PABELLATOR.weaponProperties[e]?.mode === "manual" && this.document.system.properties[e]?.enabled);
		if (e.length === 0) return null;
		let t = [`<label style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.4rem;">
      <input type="radio" name="manualProp" value="" checked />
      <span>${game.i18n.localize("Standard")}</span>
    </label>`, ...e.map((e) => `
      <label style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.4rem;">
        <input type="radio" name="manualProp" value="${e}" />
        <span>${game.i18n.localize(`PABELLATOR.sheets.weapon.properties.${e}`)}</span>
      </label>
    `)].join("");
		return foundry.applications.api.DialogV2.prompt({
			window: { title: this.document.name },
			content: `<form>${t}</form>`,
			ok: {
				label: game.i18n.localize("PABELLATOR.Roll"),
				callback: (e, t) => t.form.querySelector("input[name=\"manualProp\"]:checked")?.value || null
			},
			rejectClose: !1
		});
	}
	#r(e) {
		let t = this.document.system.schema.getField(e);
		if (!t) return {
			isSelect: !1,
			isNumber: !1,
			options: null
		};
		if (t.choices) {
			let e = typeof t.choices == "function" ? t.choices() : t.choices, n = Array.isArray(e) ? { ...Object.fromEntries(e.map((e) => [e, String(e)])) } : { ...e };
			return {
				isSelect: !0,
				isNumber: t instanceof foundry.data.fields.NumberField,
				options: n,
				localizeOptions: !0
			};
		}
		return t instanceof foundry.data.fields.NumberField ? {
			isSelect: !1,
			isNumber: !0,
			options: null
		} : {
			isSelect: !1,
			isNumber: !1,
			options: null
		};
	}
	#i(e, t) {
		return e.filter((e) => e.active && CONFIG.PABELLATOR.weaponProperties[e.key]?.overrides?.length > 0).map((e) => {
			let n = CONFIG.PABELLATOR.weaponProperties[e.key].overrides, r = t[e.key].overrides ?? {}, i = /* @__PURE__ */ new Map();
			for (let e of n) {
				let t = e.split("."), n = t.length > 1 ? t[0] : "general";
				i.has(n) || i.set(n, {
					key: n,
					label: `PABELLATOR.sheets.weapon.${n}Title`,
					fields: []
				});
				let a = this.#r(e);
				a.options && (a.options[""] = "");
				let o = i.get(n), s = {
					path: e,
					...a,
					placeholder: `PABELLATOR.sheets.weapon.${e}`,
					value: foundry.utils.getProperty(r, e) ?? ""
				};
				o.fields.push(s);
			}
			return {
				key: e.key,
				label: e.label,
				groups: Array.from(i.values())
			};
		});
	}
}, ut = class extends J {
	static PARTS = {
		...super.PARTS,
		armor: { template: "systems/pabellator/templates/sheets/armor/Armor.hbs" }
	};
	_configureRenderOptions(e) {
		super._configureRenderOptions(e), e.parts = [
			"editToggle",
			"itemHeader",
			"itemDescription",
			"armor"
		];
	}
}, dt = () => {
	game.keybindings.register("pabellator", "toggle-ui", {
		name: game.i18n.localize("PABELLATOR.keybindings.toggle-ui.name"),
		hint: game.i18n.localize("PABELLATOR.keybindings.toggle-ui.hint"),
		editable: [{ key: "KeyH" }],
		restricted: !1,
		onDown: () => (en(), !0)
	}), game.keybindings.register("pabellator", "toggle-spectator-combat-mode", {
		name: game.i18n.localize("PABELLATOR.keybindings.toggle-spectator-combat-mode.name"),
		hint: game.i18n.localize("PABELLATOR.keybindings.toggle-spectator-combat-mode.hint"),
		editable: [{ key: "KeyK" }],
		restricted: !1,
		onDown: () => (game.pabellator.spectatorCamera == null && game.user.isGM && game.socket.emit("module.pabellator", "toggle-combat-mode"), game.pabellator.spectatorCamera?.ToggleCombatMode(), !0)
	});
}, en = () => {
	document.body.classList.toggle("pabellator-hide-ui");
};
// src/settings.ts
function tn() {
	let e = nn();
	game.settings?.register("pabellator", "enable-spectator-camera", {
		name: game.i18n.localize("PABELLATOR.settings.enable-spectator-camera.name"),
		hint: game.i18n.localize("PABELLATOR.settings.enable-spectator-camera.hint"),
		scope: "world",
		config: !0,
		type: Boolean,
		default: !1,
		requiresReload: !0
	}), game.settings?.register("pabellator", "spectator-user", {
		name: game.i18n.localize("PABELLATOR.settings.spectator-user.name"),
		hint: game.i18n.localize("PABELLATOR.settings.spectator-user.hint"),
		scope: "world",
		config: !0,
		type: String,
		choices: {
			"": "",
			...e
		},
		default: "",
		requiresReload: !0
	}), game.settings?.register("pabellator", "image-popout-timeout", {
		name: "PABELLATOR.settings.image-popout-timeout.name",
		hint: "PABELLATOR.settings.image-popout-timeout.hint",
		scope: "world",
		config: !0,
		type: Number,
		default: 15
	});
}
var nn = () => {
	let e = /* @__PURE__ */ new Map();
	return game.users?.forEach((t) => {
		e.set(t.id, t.name);
	}), Object.fromEntries(e.entries());
};
// src/utils/GetMeasureTemplateCornerCoordinates.ts
function Y(e) {
	switch (e.t) {
		case "circle": return rn(e);
		case "rect": return an(e);
		case "cone":
		case "ray": return on(e);
		default: return [{
			x: e.x,
			y: e.y
		}, {
			x: e.x,
			y: e.y
		}];
	}
}
function rn(e) {
	let t = e._object.shape.radius;
	return [{
		x: e.x - t,
		y: e.y - t
	}, {
		x: e.x + t,
		y: e.y + t
	}];
}
function an(e) {
	let t = e._object.shape;
	return [{
		x: e.x + t.x,
		y: e.y + t.y
	}, {
		x: e.x + t.x + t.width,
		y: e.y + t.y + t.height
	}];
}
function on(e) {
	let t = e._object.shape.points, n = [], r = [];
	for (let i = 0; i < t.length; i += 2) n.push(e.x + t[i]), r.push(e.y + t[i + 1]);
	return [{
		x: Math.min(...n),
		y: Math.min(...r)
	}, {
		x: Math.max(...n),
		y: Math.max(...r)
	}];
}
// src/spectatorCamera.ts
var sn = () => {
	game.user?.id === game.settings?.get("pabellator", "spectator-user") && game.settings?.get("pabellator", "enable-spectator-camera") && (pabellator.spectatorCamera = new cn());
}, X = .05, cn = class {
	_hooks = [];
	_isInCombat = !1;
	_currentCombatant = null;
	_combatTargets = /* @__PURE__ */ new Map();
	_lastPlayerLocations;
	_lastCameraLocation = null;
	_lastCameraScale = null;
	_activeImagePopout = null;
	_activeImageTimeout = null;
	constructor() {
		this._lastPlayerLocations = /* @__PURE__ */ new Map(), this._lastCameraLocation = null, this._lastCameraScale = null, this._activeImagePopout = null, this._activeImageTimeout = null, this.RegisterHooks(), this.UpdatePlayerCharacters(), canvas?.dimensions && (canvas.dimensions.scale.min = 0);
	}
	Destroy() {
		for (let e of this._hooks) Hooks.off(e);
		this._hooks = [];
	}
	RegisterHooks() {
		this._hooks.push(Hooks.on("moveToken", this.OnMoveToken.bind(this)), Hooks.on("targetToken", this.OnTargetToken.bind(this)), Hooks.on("combatTurnChange", this.OnCombatTurnChange.bind(this)), Hooks.on("deleteCombat", this.OnDeleteCombat.bind(this)), Hooks.on("canvasReady", this.OnCanvasReady.bind(this)), Hooks.on("createMeasuredTemplate", this.OnCreateMeasureTemplate.bind(this)), Hooks.on("updateMeasuredTemplate", this.OnUpdateMeasureTemplate.bind(this)), Hooks.on("deleteMeasuredTemplate", this.OnDeleteMeasureTemplate.bind(this)), Hooks.on("userConnected", this.OnUserConnected.bind(this)), Hooks.on("renderImagePopout", this.OnRenderImagePopout.bind(this))), game.socket?.on("userActivity", (e, t) => {
			t.ping != null && t.cursor != null && this.PanToCoordinatesArray([...this._lastPlayerLocations.values(), t.cursor], !0);
		});
	}
	OnMoveToken(e, t, n, r) {
		let i = e.width * (game.canvas?.grid?.size ?? 1), a = e.height * (game.canvas?.grid?.size ?? 1), o = {
			x: e.x + i / 2,
			y: e.y + a / 2
		}, s = {
			x: t.destination.x + i / 2,
			y: t.destination.y + a / 2
		}, c = game.canvas?.visibility?.testVisibility(o) ?? !1, l = e._object?.visible, u = this._lastPlayerLocations.has(e.actorId);
		(this._isInCombat || u) && (u && this._lastPlayerLocations.set(e.actorId, s), c || l) && this.PanToCoordinatesArray([o, s]);
	}
	OnTargetToken(e, t, n) {
		if (!e._id) return;
		this._combatTargets.has(e._id) || this._combatTargets.set(e._id, []);
		let r = this._combatTargets.get(e._id) ?? [];
		n ? this._combatTargets.set(e._id, [...r, {
			tokenId: t.id ?? "",
			x: t.x,
			y: t.y
		}]) : this._combatTargets.set(e._id, r.filter((e) => e.tokenId !== t.id)), this._isInCombat && e._id == this._currentCombatant?.userId && this.PanToCurrentCombatant();
	}
	OnCombatTurnChange(e, t, n) {
		this._isInCombat = !0;
		let r = game.canvas?.scene?.tokens.values().find((e) => e._id === n.tokenId);
		if (r == null || r._object?.visible === !1) {
			this._currentCombatant = null;
			return;
		}
		let i = game.users?.values().find((e) => e.character?._id === r.actorId), a = game.users?.values().find((e) => e.isGM);
		this._currentCombatant = {
			userId: i?._id ?? a?._id ?? "",
			tokenId: r._id,
			x: r.x,
			y: r.y
		}, this.PanToCurrentCombatant();
	}
	OnDeleteCombat(e, t, n) {
		this._isInCombat = !1, this.PanToCoordinatesArray(this._lastPlayerLocations.values());
	}
	OnCanvasReady(e) {
		this.UpdatePlayerCharacters(), this.PanToCoordinatesArray(this._lastPlayerLocations.values());
	}
	OnCreateMeasureTemplate(e, t, n) {
		let r = Y(e);
		this._isInCombat ? this._currentCombatant != null && r.push(this._currentCombatant) : r.push(...this._lastPlayerLocations.values()), this.PanToCoordinatesArray(r);
	}
	OnUpdateMeasureTemplate(e, t, n, r) {
		let i = Y(e);
		this._isInCombat ? this._currentCombatant != null && i.push(this._currentCombatant) : i.push(...this._lastPlayerLocations.values()), this.PanToCoordinatesArray(i);
	}
	OnDeleteMeasureTemplate(e, t, n) {
		let r = [];
		this._isInCombat ? this._currentCombatant != null && r.push(this._currentCombatant) : r.push(...this._lastPlayerLocations.values()), this.PanToCoordinatesArray(r);
	}
	OnUserConnected(e, t) {
		t ? this.UpdatePlayerCharacter(e) : this._lastPlayerLocations.delete(e.character?._id);
	}
	OnRenderImagePopout(e, t, n) {
		this._activeImagePopout && this._activeImagePopout !== e && this._activeImagePopout.close(), this._activeImageTimeout && clearTimeout(this._activeImageTimeout), this._activeImagePopout = e;
		let r = game.settings?.get("pabellator", "image-popout-timeout") ?? 1e3;
		this._activeImageTimeout = setTimeout(() => {
			this._activeImagePopout === e && (e.close(), this._activeImagePopout = null, this._activeImageTimeout = null);
		}, r * 1e3);
	}
	ToggleCombatMode() {
		if (this._isInCombat = !this._isInCombat, !this._isInCombat) {
			this.PanToCoordinatesArray(this._lastPlayerLocations.values());
			return;
		}
		let e = game.combats?.values().find((e) => e.active);
		if (e == null) return;
		let t = game.canvas?.scene?.tokens.values().find((t) => t._id === e.current.tokenId);
		if (t == null || t._object?.visible === !1) {
			this._currentCombatant = null;
			return;
		}
		let n = game.users?.values().find((e) => e.character?._id === t.actorId), r = game.users?.values().find((e) => e.isGM);
		this._currentCombatant = {
			userId: n?._id ?? r?._id ?? "",
			tokenId: t._id,
			x: t.x,
			y: t.y
		}, this.PanToCurrentCombatant();
	}
	UpdatePlayerCharacters() {
		this._lastPlayerLocations.clear();
		for (let e of game.users ?? []) this.UpdatePlayerCharacter(e);
	}
	UpdatePlayerCharacter(e) {
		if (e.character == null) return;
		let t = e.character._id, n = game.canvas?.scene?.tokens.values().find((e) => e.actorId === t);
		n != null && n._object?.visible !== !1 && this._lastPlayerLocations.set(t, {
			x: n.x,
			y: n.y
		});
	}
	PanToCurrentCombatant() {
		let e = [];
		this._currentCombatant != null && e.push(this._currentCombatant);
		let t = this._currentCombatant?.userId ?? game.users?.values().find((e) => e.isGM)?._id;
		if (t != null && this._combatTargets.has(t)) {
			let n = this._combatTargets.get(t) ?? [];
			e.push(...n);
		}
		this.PanToCoordinatesArray(e);
	}
	PanToCoordinatesArray(e, t = !1) {
		if (!Array.isArray(e)) return;
		let n = e.map((e) => e.x), r = e.map((e) => e.y), i = Math.min(...n), a = Math.min(...r), o = Math.max(...n), s = Math.max(...r), c = o - i, l = s - a, u = i + c / 2, d = a + l / 2, f = Math.max(c + 200, 400), p = Math.max(l + 200, 400), m = window.innerWidth / f, h = window.innerHeight / p, g = Math.min(m, h);
		if (g = Math.max(game.canvas?.dimensions?.scale.min ?? 0, g), g = Math.min(game.canvas?.dimensions?.scale.default ?? 0, g), this._lastCameraLocation !== null) {
			let e = u - this._lastCameraLocation.x, t = d - this._lastCameraLocation.y, n = e * e + t * t, r = Math.abs(g - (this._lastCameraScale ?? 0));
			if (!(n >= 2500) && !(r >= X)) return;
		}
		this._lastCameraLocation = {
			x: u,
			y: d
		}, this._lastCameraScale = g, game.canvas?.animatePan({
			scale: g,
			x: u,
			y: d,
			duration: t ? 500 : 2500
		});
	}
}, Z = class extends j {
	static defineSchema() {
		return { ...super.defineSchema() };
	}
}, ln = class extends foundry.canvas.placeables.tokens.TokenRuler {
	get _isCombatMovementActive() {
		return !!(game.combat?.started && this.token?.actor);
	}
	_getGrantedMovement() {
		return this.token?.actor?.system?.movement?.granted ?? 0;
	}
	_getUsedMovement() {
		let e = this.token?.document?.movementHistory;
		return !Array.isArray(e) || e.length === 0 ? 0 : e.reduce((e, t) => e + (t.cost ?? 0), 0);
	}
	_getTotalTurnCost(e) {
		return this._getUsedMovement() + (e.measurement?.cost ?? 0);
	}
	_getSegmentStyle(e) {
		let t = super._getSegmentStyle(e);
		if (!this._isCombatMovementActive) return t;
		let n = this._getGrantedMovement(), r = this._getTotalTurnCost(e);
		return t.color = r <= n ? 3066993 : r <= n + 1.5 ? 0xf1c40f : 0xe74c3c, t;
	}
	_getWaypointLabelContext(e, t) {
		let n = super._getWaypointLabelContext(e, t);
		if (!n || !this._isCombatMovementActive) return super._getWaypointLabelContext(e, t);
		let r = this._getGrantedMovement(), i = canvas.scene?.grid?.units || "m";
		return n.cost = {
			total: `${Math.round(this._getTotalTurnCost(e) * 100) / 100} / ${r}`,
			units: i
		}, n;
	}
}, { HTMLField: un, NumberField: Q, SchemaField: dn, StringField: er, TypedObjectField: $, TypedSchemaField: tr } = foundry.data.fields, nr = class extends foundry.abstract.TypeDataModel {
	static defineSchema() {
		return {
			description: new un({ initial: "" }),
			nourishment: new dn({
				food: new Q({
					initial: 0,
					min: 0
				}),
				liquid: new Q({
					initial: 0,
					min: 0
				})
			}),
			equipmentSlots: new $(new Q({
				initial: 0,
				integer: !0,
				min: 0
			})),
			movementRate: new Q({
				initial: 6,
				min: 0
			}),
			creatureType: new er({
				initial: "",
				blank: !0,
				choices: () => ({
					"": "",
					...Object.fromEntries(CONFIG.PABELLATOR.creatureTypes.map((e) => [e, `PABELLATOR.creatureTypes.${e}`]))
				})
			}),
			advancements: new $(new tr(C))
		};
	}
}, rr = class e extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.sheets.ItemSheetV2) {
	isEditing = !1;
	previousIsEditing = !1;
	isEditingDescription = !1;
	static DEFAULT_OPTIONS = {
		tag: "form",
		classes: [],
		actions: {
			toggleEditing: e.#e,
			editDescription: e.#t,
			addAdvancement: e.#n,
			viewAdvancement: e.#r,
			removeAdvancement: e.#i
		},
		form: {
			submitOnChange: !0,
			closeOnSubmit: !1
		},
		position: { width: 600 },
		window: { resizable: !1 }
	};
	static TABS = { primary: {
		tabs: [
			{
				id: "description",
				icon: "fa-solid fa-file-lines",
				label: "PABELLATOR.sheets.species.tabs.description"
			},
			{
				id: "detail",
				icon: "fa-solid fa-sliders",
				label: "PABELLATOR.sheets.species.tabs.detail"
			},
			{
				id: "advancement",
				icon: "fa-solid fa-stairs",
				label: "PABELLATOR.sheets.species.tabs.advancement"
			}
		],
		initial: "description"
	} };
	static PARTS = {
		editToggle: { template: "systems/pabellator/templates/components/EditToggle.hbs" },
		speciesHeader: { template: "systems/pabellator/templates/sheets/species/SpeciesHeader.hbs" },
		speciesSheet: {
			template: "systems/pabellator/templates/sheets/species/SpeciesSheet.hbs",
			scrollable: [".species-details"]
		}
	};
	get title() {
		return this.item.name;
	}
	_configureRenderOptions(e) {
		super._configureRenderOptions(e), e.parts = [
			"editToggle",
			"speciesHeader",
			"speciesSheet"
		];
	}
	async _prepareContext(e) {
		let t = await super._prepareContext(e);
		return {
			isOwner: t.document.isOwner,
			editable: t.editable,
			isEditing: t.editable ? this.isEditing : !1,
			previousIsEditing: this.previousIsEditing,
			isEditingDescription: this.isEditing ? this.isEditingDescription : !1,
			item: t.document,
			config: CONFIG.PABELLATOR,
			isGM: t.user.isGM,
			tabs: this._prepareTabs("primary"),
			enrichedDescription: await foundry.applications.ux.TextEditor.implementation.enrichHTML(t.document.system.description, {
				async: !0,
				relativeTo: t.document
			}),
			advancements: te(t.document.system.advancements)
		};
	}
	async _onRender(e, t) {
		await super._onRender(e, t);
		let n = this.element.querySelector(".edit-toggle");
		n && (n.dataset.editing = String(e.isEditing));
	}
	async _postRender(e, t) {
		super._postRender(e, t), this.previousIsEditing = this.isEditing;
	}
	_prepareSubmitData(e, t, n) {
		return e.type === "change" && e.target === this.element.querySelector("prose-mirror") && (this.isEditingDescription = !1), super._prepareSubmitData(e, t, n);
	}
	static async #e(e, t) {
		this.isEditing = !this.isEditing, await this.render();
	}
	static async #t(e, t) {
		this.isEditingDescription = !0, await this.render();
	}
	static async #n(e, t) {
		let n = Object.keys(C).map((e) => `
            <option value="${e}">
                ${game.i18n.localize(`PABELLATOR.advancements.${e}`)}
            </option>
        `).join(""), r = `
        <div class="form-group">
            <label>${game.i18n.localize("PABELLATOR.dialogs.add-advancement-dialog.select-type")}</label>
            <select name="advancementType">
                ${n}
            </select>
        </div>
    `, i = await foundry.applications.api.DialogV2.prompt({
			window: { title: game.i18n.localize("PABELLATOR.dialogs.add-advancement-dialog.title") },
			content: r,
			ok: {
				label: game.i18n.localize("PABELLATOR.common.confirm"),
				callback: (e, t, n) => n.element.querySelector("[name=\"advancementType\"]").value
			},
			rejectClose: !1
		});
		if (!i) return;
		let a = C[i];
		if (!a) return;
		let o = new a();
		await this.item.update({ [`system.advancements.${o.id}`]: o.toObject() }), this.item.system.advancements[o.id]?.renderSheet();
	}
	static async #r(e, t) {
		this.item.system.advancements[t.dataset.advancementId]?.renderSheet();
	}
	static async #i(e, t) {
		let n = this.item.system.advancements[t.dataset.advancementId];
		n && await foundry.applications.api.DialogV2.confirm({
			window: { title: `Entfernen: ${n.name}` },
			content: `<p>Möchtest du <strong>${n.name}</strong> wirklich löschen?</p>`,
			rejectClose: !1
		}) && n.delete();
	}
};
// src/utils/MigrateItem.js
async function ir(e, t) {
	let n = game.items.filter((t) => t.type === e);
	for (let e of n) await e.update({
		type: t,
		"==system": { ...e.system }
	}, { recursive: !1 });
	for (let n of game.actors) {
		let r = n.items.filter((t) => t.type === e);
		r.length > 0 && await n.updateEmbeddedDocuments("Item", r.map((e) => ({
			_id: e.id,
			type: t,
			"==system": { ...e.system }
		})), { recursive: !1 });
	}
	for (let n of game.scenes) for (let r of n.tokens) {
		if (r.actorLink || !r.actor) continue;
		let n = r.actor.items.filter((t) => t.type === e);
		n.length > 0 && await r.actor.updateEmbeddedDocuments("Item", n.map((e) => ({
			_id: e.id,
			type: t,
			"==system": { ...e.system }
		})), { recursive: !1 });
	}
	n.length > 0 && ui.notifications.info(`Migration abgeschlossen: ${e}-Items wurden zu ${t}-Items umgewandelt.`);
}
Hooks.once("init", async () => {
	console.log("PaBellator | Initializing Pen and Bellator System"), dt(), CONFIG.PABELLATOR = e, CONFIG.INITIALIZING = !0, CONFIG.Actor.documentClass = ct, CONFIG.Actor.dataModels = { character: V }, CONFIG.Item.documentClass = ot, CONFIG.Item.dataModels = {
		weapon: nt,
		armor: rt,
		loot: Z,
		ordinary: Z,
		species: nr
	}, CONFIG.Token.rulerClass = ln, CONFIG.Combat.initiative = {
		formula: "1d20",
		decimals: 2
	}, foundry.applications.apps.DocumentSheetConfig.unregisterSheet(Actor, "core", foundry.appv1.sheets.ActorSheet), foundry.applications.apps.DocumentSheetConfig.registerSheet(Actor, "pabellator", se, {
		types: ["character"],
		makeDefault: !0,
		label: "PABELLATOR.SheetClassCharacter"
	}), foundry.applications.apps.DocumentSheetConfig.unregisterSheet(Item, "core", foundry.appv1.sheets.ActorSheet), foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, "pabellator", ut, {
		types: ["armor"],
		makeDefault: !0,
		label: "PABELLATOR.SheetClassArmor"
	}), foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, "pabellator", lt, {
		types: ["weapon"],
		makeDefault: !0,
		label: "PABELLATOR.SheetClassWeapon"
	}), foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, "pabellator", J, {
		types: ["ordinary"],
		makeDefault: !0,
		label: "PABELLATOR.SheetClassOrdinary"
	}), foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, "pabellator", rr, {
		types: ["species"],
		makeDefault: !0,
		label: "PABELLATOR.SheetClassSpecies"
	}), await foundry.applications.handlebars.loadTemplates([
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
		"systems/pabellator/templates/sheets/species/SpeciesDetails.hbs"
	]), ar();
}), Hooks.once("ready", async () => {
	tn(), sn(), game.socket?.on("module.pabellator", (e) => {
		e === "toggle-combat-mode" && pabellator.spectatorCamera?.ToggleCombatMode();
	}), CONFIG.INITIALIZING = !1, game.user?.isGM && await ir("loot", "ordinary");
}), Hooks.once("babele.init", (e) => {
	e.setSystemTranslationsDir("lang/babele");
});
function ar() {
	Handlebars.registerHelper("equals", (e, t) => e === t), Handlebars.registerHelper("contains", (e, t) => e.includes(t)), Handlebars.registerHelper("isGreater", (e, t) => e > t), Handlebars.registerHelper("isEqualOrGreater", (e, t) => e >= t), Handlebars.registerHelper("ifOR", (e, t) => e || t), Handlebars.registerHelper("doLog", (e) => console.log(e)), Handlebars.registerHelper("toBoolean", (e) => e === "true"), Handlebars.registerHelper("for", (e, t, n, r) => {
		let i = "";
		for (let a = e; a <= t; a += n) i += r.fn(a);
		return i;
	}), Handlebars.registerHelper("times", (e, t) => {
		let n = "";
		for (let r = 0; r < e; r++) n += t.fn(r);
		return n;
	}), Handlebars.registerHelper("notEmpty", (e) => e == 0 || e == "0" || e != null && e != "");
}

//# sourceMappingURL=pabellator.js.map