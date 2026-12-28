import ApplicationV2 = foundry.applications.api.ApplicationV2;
import { DeepPartial } from "fvtt-types/utils";
export type ExtractAppTypes<T> =
  T extends ApplicationV2<infer TContext, infer TConfig, infer TOptions>
    ? {
        context: TContext;
        config: TConfig;
        options: DeepPartial<TOptions> & { isFirstRender: boolean };
      }
    : never;

export type BaseContext<TBase extends new (...args: any[]) => any> =
  ExtractAppTypes<InstanceType<TBase>>["context"];

export type BaseConfig<TBase extends new (...args: any[]) => any> =
  ExtractAppTypes<InstanceType<TBase>>["config"];

export type BaseRenderOptions<TBase extends new (...args: any[]) => any> =
  ExtractAppTypes<InstanceType<TBase>>["options"];
