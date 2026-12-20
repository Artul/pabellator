const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class ItemSelectionDialog extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "pa-bellator-item-selector",
    classes: ["pa-bellator", "item-selector-dialog"],
    tag: "div",
    window: {
      resizable: true
    },
    position: {
      width: 750,
      height: 550
    },
    actions: {
      cyclePackState: ItemSelectionDialog.#onCyclePackState,
      selectPreview: ItemSelectionDialog.#onSelectPreview,
      toggleCheckbox: ItemSelectionDialog.#onToggleCheckbox,
      confirmSelection: ItemSelectionDialog.#onConfirmSelection
    }
  };
  static PARTS = {
    main: { template: "systems/pabellator/templates/dialogs/item-selector/ItemSelector.hbs" },
    footer: { template: "systems/pabellator/templates/dialogs/item-selector/ItemSelectorFooter.hbs" }
  };
  /**
   * Öffnet den Dialog und gibt ein Promise zurück, das mit dem gewählten Item-Dokument
   * (oder einem Array von Item-Dokumenten bei multiSelect: true) auflöst.
   * Gibt null zurück, wenn der Dialog abgebrochen/geschlossen wurde.
   *
   * @param {object} options
   * @param {string} options.itemType - Der gesuchte Item-Typ (z.B. "species")
   * @param {boolean} [options.multiSelect=false] - Einzel- oder Mehrfachauswahl
   * @param {string} [options.descriptionField="system.description"] - Pfad zur Beschreibung im Item
   * @returns {Promise<Item|Item[]|null>}
   */
  static async prompt(options = {}) {
    return new Promise((resolve) => {
      const dialog = new this({
        ...options,
        resolve
      });
      dialog.render(true);
    });
  }
  constructor(options = {}) {
    super(options);
    this.actor = options.actor;
    this.itemType = options.itemType;
    this.multiSelect = options.multiSelect ?? false;
    this.maxSelections = this.multiSelect ? (options.maxSelections ?? Infinity) : 1;
    const hasLimit = this.multiSelect && Number.isFinite(this.maxSelections);
    this.exactSelections = hasLimit ? Boolean(options.exactSelections) : false;
    this.descriptionField = options.descriptionField ?? "system.description";
    this._resolve = options.resolve ?? (() => {});
    this._resolved = false;
    // Interner UI-Zustand
    this.searchQuery = "";
    this.allItems = [];
    this.packs = []; // { id, label, state: "normal" | "top" | "bottom" | "hidden" }
    this.selectedUuids = new Set();
    this.activePreviewUuid = null;
    this.enrichedDescription = "";
    this._isLoaded = false;

    // Debounced Such-Handler erstellen (200ms Verzögerung nach dem letzten Tastendruck)
    this._debouncedSearch = foundry.utils.debounce((query) => {
      this.searchQuery = query;
      this.render();
    }, 250);
  }
  /**
   * Prüft, ob die aktuelle Auswahl gültig ist und bestätigt werden darf
   * @returns {boolean}
   */
  get canConfirm() {
    const count = this.selectedUuids.size;
    if (count === 0) {
      return false;
    }
    if (this.exactSelections) {
      return count === this.maxSelections;
    }
    return count <= this.maxSelections;
  }
  /**
   * Lädt beim ersten Öffnen alle Indizes aus Welt und Kompendien
   */
  async _loadSources() {
    if (this._isLoaded) {
      return;
    }
    // 1. Welt-Items als eigene virtuelle Quelle aufnehmen
    const worldItems = game.items.filter((item) => (item).type === this.itemType);
    if (worldItems.length > 0) {
      this.packs.push({ id: "world", label: "Welt", state: "normal" });
      for (const item of worldItems) {
        this.allItems.push({
          uuid: item.uuid,
          name: item.name,
          img: item.img,
          packId: "world",
          packLabel: "Welt"
        });
      }
    }
    // 2. Alle Item-Kompendien indizieren
    for (const pack of game.packs.filter(p => p.documentName === "Item")) {
      const index = await pack.getIndex({ fields: ["type", "img"] });
      const matchingEntries = index.filter((entry) => entry.type === this.itemType);
      if (matchingEntries.length > 0) {
        this.packs.push({
          id: pack.collection,
          label: pack.metadata.label,
          state: "normal"
        });
        for (const entry of matchingEntries) {
          this.allItems.push({
            uuid: entry.uuid,
            name: entry.name,
            img: entry.img,
            packId: pack.collection,
            packLabel: pack.metadata.label
          });
        }
      }
    }
    this._isLoaded = true;
  }

  /**
   * Bereitet alle Daten für dein Handlebars-Template auf
   */
  async _prepareContext(options) {
    await this._loadSources();
    // Map für schnellen Zugriff auf den aktuellen Pack-Status
    const packStateMap = new Map(this.packs.map(p => [p.id, p.state]));
    // Prioritäts-Gewichtung für die Sortierung
    const weight = { top: 0, normal: 1, bottom: 2 };
    const limitReached = this.selectedUuids.size >= this.maxSelections;
    // Filtern & Sortieren
    const filteredItems = this.allItems.filter(item => {
      const state = packStateMap.get(item.packId);
      if (state === "hidden") {
        return false;
      }
      return !(this.searchQuery && !item.name.toLowerCase().includes(this.searchQuery));
    });
    const sortedItems = filteredItems.sort((a, b) => {
      const weightA = weight[packStateMap.get(a.packId)] ?? 1;
      const weightB = weight[packStateMap.get(b.packId)] ?? 1;
      if (weightA !== weightB) return weightA - weightB;
      return a.name.localeCompare(b.name, game.i18n.lang);
    });
    const mappedItems = sortedItems.map((item) =>  {
      const isChecked = this.selectedUuids.has(item.uuid);
      return {
        ...item,
        isPreview: item.uuid === this.activePreviewUuid,
        isChecked,
        isDisabled: this.multiSelect && limitReached && !isChecked
      }
    });
    // Aktives Vorschau-Objekt für den Hauptbereich holen
    const activeItem = filteredItems.find(i => i.uuid === this.activePreviewUuid) ?? null;
    return {
      packs: this.packs,
      items: mappedItems,
      searchQuery: this.searchQuery,
      multiSelect: this.multiSelect,
      hasSelection: this.selectedUuids.size > 0,
      canConfirm: this.canConfirm,
      exactSelections: this.exactSelections,
      selectionCount: this.selectedUuids.size,
      maxSelections: Number.isFinite(this.maxSelections) ? this.maxSelections : null,
      limitReached,
      activeItem,
      enrichedDescription: this.enrichedDescription
    };
  }
  /**
   * Kleiner Hook vor dem Rendern: Merkt sich, ob das Suchfeld gerade aktiv ist
   */
  async _preRender(context, options) {
    await super._preRender(context, options);
    const activeEl = document.activeElement;
    if (activeEl && activeEl.matches("[data-search-input]")) {
      this._searchCursorState = {
        start: activeEl.selectionStart,
        end: activeEl.selectionEnd
      };
    } else {
      this._searchCursorState = null;
    }
  }
  /**
   * Stellt nach dem Re-Render Fokus und exakte Cursor-Position wieder her
   */
  _onRender(context, options) {
    super._onRender(context, options);
    const searchInput = this.element.querySelector("[data-search-input]");
    if (!searchInput) {
      return;
    }
    searchInput.addEventListener("input", (event) => {
      this._debouncedSearch(event.target.value);
    });
    if (this._searchCursorState) {
      const { start, end } = this._searchCursorState;
      this._searchCursorState = null;
      searchInput.focus();
      searchInput.setSelectionRange(start, end);
    }
  }
  /* -------------------------------------------- */
  /*  Action Handlers (für data-action="..." im HBS) */
  /* -------------------------------------------- */
  /**
   * Schaltet den Status eines Kompendiums durch: normal -> top -> bottom -> hidden -> normal
   */
  static #onCyclePackState(event, target) {
    const packId = target.dataset.packId;
    const pack = this.packs.find(p => p.id === packId);
    if (!pack) {
      return;
    }
    const cycle = ["normal", "top", "bottom", "hidden"];
    const nextIndex = (cycle.indexOf(pack.state) + 1) % cycle.length;
    pack.state = cycle[nextIndex];
    this.render();
  }
  /**
   * Lädt die Beschreibung eines Items für den Hauptbereich (und markiert es im Single-Select)
   */
  static async #onSelectPreview(event, target) {
    const itemUuid = target.dataset.itemUuid;
    if (!itemUuid || itemUuid === this.activePreviewUuid) {
      return;
    }
    this.activePreviewUuid = itemUuid;
    // Im Single-Select-Modus ist das angeklickte Item gleichzeitig die aktive Auswahl
    if (!this.multiSelect) {
      this.selectedUuids.clear();
      this.selectedUuids.add(itemUuid);
    }
    // Vollständiges Dokument aus Datenbank/Kompendium laden für die Beschreibung
    const doc = await fromUuid(itemUuid);
    const rawDescription = foundry.utils.getProperty(doc, this.descriptionField) ?? "";
    // HTML anreichern (für @UUID Links, Inline-Rolls [[/r ...]], etc.)
    this.enrichedDescription = await foundry.applications.ux.TextEditor.implementation.enrichHTML(rawDescription, {
      async: true,
      relativeTo: doc
    });
    this.render();
  }

  /**
   * Schaltet die Checkbox im Multi-Select-Modus um
   */
  static #onToggleCheckbox(event, target) {
    event.stopPropagation(); // Verhindert, dass gleichzeitig #onSelectPreview ausgelöst wird
    const itemUuid = target.dataset.itemUuid;
    if (!itemUuid) {
      return;
    }
    if (this.selectedUuids.has(itemUuid)) {
      this.selectedUuids.delete(itemUuid);
    } else {
      if (this.selectedUuids.size >= this.maxSelections) {
        // Todo: localize
        ui.notifications.warn(`Du kannst maximal ${this.maxSelections} Einträge auswählen.`);
        target.checked = false; // Falls das Browser-Event die Checkbox optisch schon gesetzt hat
        return;
      }
      this.selectedUuids.add(itemUuid);
    }
    this.render();
  }
  /**
   * Löst das Promise mit den geladenen Item-Dokumenten auf und schließt den Dialog
   */
  static async #onConfirmSelection(event, target) {
    if (!this.canConfirm) {
      return;
    }
    const docs = [];
    for (const uuid of this.selectedUuids) {
      const doc = await fromUuid(uuid);
      if (doc) docs.push(doc);
    }
    this._resolved = true;
    this._resolve(this.multiSelect ? docs : (docs[0] ?? null));
    this.close();
  }
  /**
   * Falls der User den Dialog über das "X" oder ESC schließt, ohne zu bestätigen,
   * lösen wir das Promise sauber mit null auf, damit kein await hängen bleibt.
   */
  async close(options = {}) {
    if (!this._resolved) {
      this._resolved = true;
      this._resolve(null);
    }
    return super.close(options);
  }
}

