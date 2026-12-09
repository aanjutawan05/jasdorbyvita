// actionFields(): Bun macro (import ... with { type: "macro" }). Runs at build
// time, reads each action's zod request schema and returns HTML input
// attributes (name, required, minLength/maxLength, type/min/max/step) so
// form inputs match the server's validation. Arrays of objects nest, e.g.
// FIELDS.adminSetCityPrices.entries.salePrice. Only plain values reach the
// client bundle; no server code is bundled.
import type { z } from "zod";

export type FieldProps = { name: string } & Record<string, string | number | boolean>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyActions = Record<string, { request: any }>;

type FieldsOf<T> = {
  [F in keyof T]-?: NonNullable<T[F]> extends ReadonlyArray<infer E>
    ? E extends Record<string, unknown>
      ? FieldsOf<E>
      : FieldProps
    : FieldProps;
};

export type ActionFields<A extends AnyActions> = {
  [K in keyof A]: FieldsOf<z.input<A[K]["request"]>>;
};

type Nested = { [k: string]: FieldProps | Nested };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function def(s: any): any {
  return s?._zod?.def ?? s?.def ?? {};
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function unwrap(schema: any): { s: any; required: boolean } {
  let s = schema;
  let required = true;
  for (let i = 0; i < 10; i++) {
    const t = def(s).type;
    if (t === "optional" || t === "default" || t === "nullable" || t === "prefault" || t === "catch") {
      required = false;
      s = def(s).innerType;
      continue;
    }
    if (t === "pipe") {
      s = def(s).in;
      continue;
    }
    break;
  }
  return { s, required };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function objectFields(shape: Record<string, any>): Nested {
  const out: Nested = {};
  for (const [field, schema] of Object.entries(shape)) {
    const { s } = unwrap(schema);
    if (def(s).type === "array") {
      const el = unwrap(def(s).element).s;
      const elShape = def(el).shape;
      if (def(el).type === "object" && elShape) {
        out[field] = objectFields(elShape);
        continue;
      }
    }
    out[field] = fieldProps(field, schema);
  }
  return out;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fieldProps(name: string, schema: any): FieldProps {
  const { s, required } = unwrap(schema);
  const t = def(s).type;
  const out: FieldProps = { name };
  if (t === "number" || t === "int") {
    out.type = "number";
    if (s.isInt || def(s).format === "safeint" || t === "int") out.step = 1;
    if (required) out.required = true;
    if (Number.isFinite(s.minValue)) out.min = s.minValue;
    if (Number.isFinite(s.maxValue)) out.max = s.maxValue;
    return out;
  }
  if (t === "string") {
    if (typeof s.minLength === "number" && s.minLength > 0) out.minLength = s.minLength;
    if (required) out.required = true;
    if (typeof s.maxLength === "number") out.maxLength = s.maxLength;
    const fmt = s.format ?? def(s).format;
    if (fmt === "email") out.type = "email";
    if (fmt === "url") out.type = "url";
    return out;
  }
  if (required) out.required = true;
  return out;
}

async function computeFields(): Promise<Record<string, Nested>> {
  // Relative to this file: packages/space-sdk/src -> server/src/actions
  const mod = (await import("../../../server/src/actions")) as { Actions: AnyActions };
  const result: Record<string, Nested> = {};
  for (const [action, spec] of Object.entries(mod.Actions)) {
    const shape = def(spec.request).shape;
    if (!shape || typeof shape !== "object") continue;
    result[action] = objectFields(shape);
  }
  return result;
}

// Typed as synchronous for callers; at build time Bun awaits the promise and
// inlines the resulting object.
export function actionFields<A extends AnyActions>(): ActionFields<A> {
  return computeFields() as unknown as ActionFields<A>;
}
