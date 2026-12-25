import ApplicationV2 = foundry.applications.api.ApplicationV2;
import HandlebarsApplicationMixin = foundry.applications.api.HandlebarsApplicationMixin;
import { DeepPartial } from "fvtt-types/utils";
import { IAdvancementSheetConfiguration } from "./abstracts/AdvancementSheet";

export interface IItemSelectionDialogContext
  extends ApplicationV2.RenderContext {
  packs: Array<IPack>;
  items: Array<IMappedItem>;
  searchQuery: string;
  multiSelect: boolean;
  hasSelection: boolean;
  canConfirm: boolean;
  exactSelections: boolean;
  selectionCount: number;
  maxSelections: number | null;
  limitReached: boolean;
  activeItem: IItem | null;
  enrichedDescription: string;
}

export interface IItemSelectionDialogConfiguration
  extends ApplicationV2.Configuration {
  itemType: string;
  multiSelect: boolean;
  descriptionField: string;
  maxSelections: number;
  exactSelections: boolean;
  resolve: (document: Item | Item[] | null) => void;
}

interface IItemSelectionDialogRenderOptions
  extends
    ApplicationV2.RenderOptions,
    HandlebarsApplicationMixin.RenderOptions {}

interface IPack {
  id: string;
  label: string;
  state: "normal" | "top" | "bottom" | "hidden";
}
interface IItem {
  uuid: string;
  name: string;
  img: string;
  packId: string;
  packLabel: string;
}
interface IMappedItem extends IItem {
  isPreview: boolean;
  isChecked: boolean;
  isDisabled: boolean;
}
export class ItemSelectionDialog extends HandlebarsApplicationMixin(
  ApplicationV2,
)<IItemSelectionDialogContext, IItemSelectionDialogConfiguration> {
  static override DEFAULT_OPTIONS: DeepPartial<IAdvancementSheetConfiguration> =
    {
      id: "pa-bellator-item-selector",
      classes: ["pa-bellator", "item-selector-dialog"],
      tag: "div",
      window: {
        resizable: true,
      },
      position: {
        width: 750,
        height: 550,
      },
      actions: {
        cyclePackState: ItemSelectionDialog.onCyclePackState,
        selectPreview: ItemSelectionDialog.onSelectPreview,
        toggleCheckbox: ItemSelectionDialog.onToggleCheckbox,
        confirmSelection: ItemSelectionDialog.onConfirmSelection,
      },
    };
  static override PARTS: Record<
    string,
    HandlebarsApplicationMixin.HandlebarsTemplatePart
  > = {
    main: {
      template:
        "systems/pabellator/templates/dialogs/item-selector/ItemSelector.hbs",
    },
    footer: {
      template:
        "systems/pabellator/templates/dialogs/item-selector/ItemSelectorFooter.hbs",
    },
  };
  private itemType: string | undefined;
  private multiSelect: boolean;
  private maxSelections: number;
  private exactSelections: boolean;
  private descriptionField: string;
  protected _resolve;
  protected _resolved: boolean;
  private searchQuery: string;
  private allItems: Array<IItem>;
  private packs: Array<IPack>;
  private selectedUuids: Set<string>;
  private activePreviewUuid: string | null;
  private enrichedDescription: string;
  protected _isLoaded: boolean;
  protected _debouncedSearch;
  protected _searchCursorState: {
    start: number | null;
    end: number | null;
  } | null = null;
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
  public static async prompt(options = {}): Promise<Item | Item[] | null> {
    return new Promise((resolve) => {
      const dialog = new this({
        ...options,
        resolve,
      });
      dialog.render({ force: true });
    });
  }
  private constructor(options: DeepPartial<IItemSelectionDialogConfiguration>) {
    super(options);
    this.itemType = options.itemType;
    this.multiSelect = options.multiSelect ?? false;
    this.maxSelections = this.multiSelect
      ? (options.maxSelections ?? Infinity)
      : 1;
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
    this._debouncedSearch = foundry.utils.debounce((query: string) => {
      this.searchQuery = query;
      this.render();
    }, 250);
  }
  /**
   * Prüft, ob die aktuelle Auswahl gültig ist und bestätigt werden darf
   * @returns {boolean}
   */
  private get canConfirm() {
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
  protected async _loadSources() {
    if (this._isLoaded) {
      return;
    }
    // 1. Welt-Items als eigene virtuelle Quelle aufnehmen
    const worldItems =
      game.items?.filter((item) => item.type === this.itemType) ?? [];
    if (worldItems.length > 0) {
      this.packs.push({ id: "world", label: "Welt", state: "normal" });
      for (const item of worldItems) {
        this.allItems.push({
          uuid: item.uuid,
          name: item.name ?? "",
          img: item.img ?? "",
          packId: "world",
          packLabel: "Welt",
        });
      }
    }
    // 2. Alle Item-Kompendien indizieren
    for (const pack of game.packs?.filter((p) => p.documentName === "Item") ??
      []) {
      const index = await pack.getIndex({ fields: ["type", "img"] });
      const matchingEntries = index.filter(
        // @ts-ignore
        (entry) => entry.type === this.itemType,
      );
      if (matchingEntries.length > 0) {
        this.packs.push({
          id: pack.collection,
          label: pack.metadata.label,
          state: "normal",
        });
        for (const entry of matchingEntries) {
          this.allItems.push({
            uuid: entry.uuid,
            name: entry.name ?? "",
            // @ts-ignore
            img: entry.img ?? "",
            packId: pack.collection,
            packLabel: pack.metadata.label,
          });
        }
      }
    }
    this._isLoaded = true;
  }

  /**
   * Bereitet alle Daten für dein Handlebars-Template auf
   */
  protected override async _prepareContext(
    options: DeepPartial<IItemSelectionDialogRenderOptions>,
  ): Promise<IItemSelectionDialogContext> {
    await this._loadSources();
    // Map für schnellen Zugriff auf den aktuellen Pack-Status
    const packStateMap = new Map(this.packs.map((p) => [p.id, p.state]));
    // Prioritäts-Gewichtung für die Sortierung
    const weight = { top: 0, normal: 1, bottom: 2, hidden: 3 };
    const limitReached = this.selectedUuids.size >= this.maxSelections;
    // Filtern & Sortieren
    const filteredItems = this.allItems.filter((item) => {
      const state = packStateMap.get(item.packId);
      if (state === "hidden") {
        return false;
      }
      return !(
        this.searchQuery && !item.name.toLowerCase().includes(this.searchQuery)
      );
    });
    const sortedItems = filteredItems.sort((a, b) => {
      const weightA = weight[packStateMap.get(a.packId) ?? "normal"] ?? 1;
      const weightB = weight[packStateMap.get(b.packId) ?? "normal"] ?? 1;
      if (weightA !== weightB) return weightA - weightB;
      return a.name.localeCompare(b.name, game.i18n?.lang);
    });
    const mappedItems = sortedItems.map((item) => {
      const isChecked = this.selectedUuids.has(item.uuid);
      return {
        ...item,
        isPreview: item.uuid === this.activePreviewUuid,
        isChecked,
        isDisabled: this.multiSelect && limitReached && !isChecked,
      };
    });
    // Aktives Vorschau-Objekt für den Hauptbereich holen
    const activeItem =
      filteredItems.find((i) => i.uuid === this.activePreviewUuid) ?? null;
    return {
      packs: this.packs,
      items: mappedItems,
      searchQuery: this.searchQuery,
      multiSelect: this.multiSelect,
      hasSelection: this.selectedUuids.size > 0,
      canConfirm: this.canConfirm,
      exactSelections: this.exactSelections,
      selectionCount: this.selectedUuids.size,
      maxSelections: Number.isFinite(this.maxSelections)
        ? this.maxSelections
        : null,
      limitReached,
      activeItem,
      enrichedDescription: this.enrichedDescription,
    };
  }
  /**
   * Kleiner Hook vor dem Rendern: Merkt sich, ob das Suchfeld gerade aktiv ist
   */
  protected override async _preRender(
    context: DeepPartial<IItemSelectionDialogContext>,
    options: DeepPartial<IItemSelectionDialogRenderOptions>,
  ) {
    await super._preRender(context, options);
    const activeEl: HTMLInputElement | null =
      document.activeElement as HTMLInputElement | null;
    if (activeEl && activeEl.matches("[data-search-input]")) {
      this._searchCursorState = {
        start: activeEl.selectionStart,
        end: activeEl.selectionEnd,
      };
    } else {
      this._searchCursorState = null;
    }
  }
  /**
   * Stellt nach dem Re-Render Fokus und exakte Cursor-Position wieder her
   */
  protected override async _onRender(
    context: DeepPartial<IItemSelectionDialogContext>,
    options: DeepPartial<IItemSelectionDialogRenderOptions>,
  ) {
    await super._onRender(context, options);
    const searchInput = this.element.querySelector<HTMLInputElement>(
      "[data-search-input]",
    );
    if (!searchInput) {
      return;
    }
    searchInput.addEventListener("input", (event) => {
      if (!event.target) {
        return;
      }
      this._debouncedSearch((event.target as HTMLInputElement).value);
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
  private static onCyclePackState(
    this: ItemSelectionDialog,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    const packId = target.dataset.packId;
    const pack = this.packs.find((p) => p.id === packId);
    if (!pack) {
      return;
    }
    const cycle: Array<"normal" | "top" | "bottom" | "hidden"> = [
      "normal",
      "top",
      "bottom",
      "hidden",
    ];
    const nextIndex = (cycle.indexOf(pack.state) + 1) % cycle.length;
    pack.state = cycle[nextIndex];
    this.render();
  }
  /**
   * Lädt die Beschreibung eines Items für den Hauptbereich (und markiert es im Single-Select)
   */
  private static async onSelectPreview(
    this: ItemSelectionDialog,
    event: PointerEvent,
    target: HTMLElement,
  ) {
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
    const document = await fromUuid(itemUuid);
    const rawDescription: string =
      (foundry.utils.getProperty(
        document as object,
        this.descriptionField,
      ) as string) ?? "";
    // HTML anreichern (für @UUID Links, Inline-Rolls [[/r ...]], etc.)
    this.enrichedDescription =
      await foundry.applications.ux.TextEditor.implementation.enrichHTML(
        rawDescription,
        {
          //async: true,
          relativeTo: document as any | undefined,
        },
      );
    this.render();
  }

  /**
   * Schaltet die Checkbox im Multi-Select-Modus um
   */
  private static onToggleCheckbox(
    this: ItemSelectionDialog,
    event: PointerEvent,
    target: HTMLInputElement,
  ) {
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
        ui.notifications?.warn(
          `Du kannst maximal ${this.maxSelections} Einträge auswählen.`,
        );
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
  private static async onConfirmSelection(
    this: ItemSelectionDialog,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    if (!this.canConfirm) {
      return;
    }
    const documents = [];
    for (const uuid of this.selectedUuids) {
      const document = await fromUuid(uuid);
      if (document && document instanceof Item) {
        documents.push(document);
      }
    }
    this._resolved = true;
    this._resolve(this.multiSelect ? documents : (documents[0] ?? null));
    this.close();
  }
  /**
   * Falls der User den Dialog über das "X" oder ESC schließt, ohne zu bestätigen,
   * lösen wir das Promise sauber mit null auf, damit kein await hängen bleibt.
   */
  public override async close(options = {}) {
    if (!this._resolved) {
      this._resolved = true;
      this._resolve(null);
    }
    return super.close(options);
  }
}
