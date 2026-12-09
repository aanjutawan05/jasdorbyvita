// Server side: action definition helpers. Same runtime shape as the old SDK,
// so server.mjs (which checks __brand) keeps working unchanged.
import { z } from "zod";
import type { LibSQLDatabase } from "drizzle-orm/libsql";

export { z };

export const ACTION_BRAND = "@hatch/space-sdk/action/v1" as const;

export type BlobStore = {
  put(key: string, bytes: Uint8Array, opts?: { contentType?: string }): Promise<unknown>;
  getUrl(key: string): Promise<string>;
};

export type Ctx = {
  slug?: string;
  invocationId?: string;
  db<S extends Record<string, unknown> = Record<string, never>>(): LibSQLDatabase<S>;
  blobs: BlobStore;
  invalidateQueries(...keys: unknown[]): void;
  tool: { web_search(query: string): Promise<unknown> };
  inference: {
    complete<T extends z.ZodType>(prompt: string, opts: { schema: T }): Promise<z.infer<T>>;
  };
};

export type ActionSpec<Req extends z.ZodType, Res extends z.ZodType> = {
  description?: string;
  privileged?: boolean;
  request: Req;
  response: Res;
  handler: (ctx: Ctx, args: z.infer<Req>) => Promise<z.input<Res>> | z.input<Res>;
};

export type ActionDef<Req extends z.ZodType = z.ZodType, Res extends z.ZodType = z.ZodType> = {
  __brand: typeof ACTION_BRAND;
  description?: string;
  privileged?: boolean;
  request: Req;
  response: Res;
  handler: (ctx: Ctx, args: z.infer<Req>) => Promise<z.input<Res>> | z.input<Res>;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ActionsModule = Record<string, ActionDef<any, any>>;

export function defineAction<Req extends z.ZodType, Res extends z.ZodType>(
  spec: ActionSpec<Req, Res>,
): ActionDef<Req, Res> {
  return {
    __brand: ACTION_BRAND,
    request: spec.request,
    response: spec.response,
    ...(spec.description !== undefined ? { description: spec.description } : {}),
    ...(spec.privileged !== undefined ? { privileged: spec.privileged } : {}),
    handler: spec.handler,
  };
}
