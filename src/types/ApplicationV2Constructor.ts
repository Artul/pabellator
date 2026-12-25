import ApplicationV2 = foundry.applications.api.ApplicationV2;

/**
 * Generischer Konstruktor-Typ für jede ApplicationV2, die bestimmte Optionen erwartet.
 * TOptions = die spezifischen Optionen (z. B. { advancement: MyAdvancement })
 * TApp = optional die spezifische ApplicationV2-Unterklasse
 */
export type ApplicationV2Constructor<
  TOptions extends Record<string, unknown> = Record<string, never>,
  TApp extends ApplicationV2<any, any, any> = ApplicationV2<any, any, any>,
> = new (options: Partial<ApplicationV2.Configuration> & TOptions) => TApp;
