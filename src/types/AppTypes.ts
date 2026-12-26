import ApplicationV2 = foundry.applications.api.ApplicationV2;
export type ExtractAppTypes<T> =
  T extends ApplicationV2<infer TContext, infer TConfig, infer TOptions>
    ? { context: TContext; config: TConfig; options: TOptions }
    : never;

export type BaseContext<TBase extends new (...args: any[]) => any> =
  ExtractAppTypes<InstanceType<TBase>>["context"];

export type BaseConfig<TBase extends new (...args: any[]) => any> =
  ExtractAppTypes<InstanceType<TBase>>["config"];

export type BaseRenderOptions<TBase extends new (...args: any[]) => any> =
  ExtractAppTypes<InstanceType<TBase>>["options"];
