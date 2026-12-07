// @bun
// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/core.js
var _a;
function $constructor(name, initializer, params) {
  function init(inst, def) {
    if (!inst._zod) {
      Object.defineProperty(inst, "_zod", {
        value: {
          def,
          constr: _,
          traits: new Set
        },
        enumerable: false
      });
    }
    if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer(inst, def);
    const proto = _.prototype;
    const keys = Object.keys(proto);
    for (let i = 0;i < keys.length; i++) {
      const k = keys[i];
      if (!(k in inst)) {
        inst[k] = proto[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;

  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    var _a;
    const inst = params?.Parent ? new Definition : this;
    init(inst, def);
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    for (const fn of inst._zod.deferred) {
      fn();
    }
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, {
    value: (inst) => {
      if (params?.Parent && inst instanceof params.Parent)
        return true;
      return inst?._zod?.traits?.has(name);
    }
  });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
var $brand = Symbol("zod_brand");

class $ZodAsyncError extends Error {
  constructor() {
    super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
  }
}

class $ZodEncodeError extends Error {
  constructor(name) {
    super(`Encountered unidirectional transform during encode: ${name}`);
    this.name = "ZodEncodeError";
  }
}
(_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
  if (newConfig)
    Object.assign(globalConfig, newConfig);
  return globalConfig;
}
// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint")
    return value.toString();
  return value;
}
function cached(getter) {
  const set = false;
  return {
    get value() {
      if (!set) {
        const value = getter();
        Object.defineProperty(this, "value", { value });
        return value;
      }
      throw new Error("cached value already set");
    }
  };
}
function nullish(input) {
  return input === null || input === undefined;
}
function cleanRegex(source) {
  const start = source.startsWith("^") ? 1 : 0;
  const end = source.endsWith("$") ? source.length - 1 : source.length;
  return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
  const ratio = val / step;
  const roundedRatio = Math.round(ratio);
  const tolerance = Number.EPSILON * Math.max(Math.abs(ratio), 1);
  if (Math.abs(ratio - roundedRatio) < tolerance)
    return 0;
  return ratio - roundedRatio;
}
var EVALUATING = /* @__PURE__ */ Symbol("evaluating");
function defineLazy(object, key, getter) {
  let value = undefined;
  Object.defineProperty(object, key, {
    get() {
      if (value === EVALUATING) {
        return;
      }
      if (value === undefined) {
        value = EVALUATING;
        value = getter();
      }
      return value;
    },
    set(v) {
      Object.defineProperty(object, key, {
        value: v
      });
    },
    configurable: true
  });
}
function assignProp(target, prop, value) {
  Object.defineProperty(target, prop, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
  return JSON.stringify(str);
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = /* @__PURE__ */ cached(() => {
  if (globalConfig.jitless) {
    return false;
  }
  if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
    return false;
  }
  try {
    const F = Function;
    new F("");
    return true;
  } catch (_) {
    return false;
  }
});
function isPlainObject(o) {
  if (isObject(o) === false)
    return false;
  const ctor = o.constructor;
  if (ctor === undefined)
    return true;
  if (typeof ctor !== "function")
    return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false)
    return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject(o))
    return { ...o };
  if (Array.isArray(o))
    return [...o];
  if (o instanceof Map)
    return new Map(o);
  if (o instanceof Set)
    return new Set(o);
  return o;
}
var propertyKeyTypes = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent)
    cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params)
    return {};
  if (typeof params === "string")
    return { error: () => params };
  if (params?.message !== undefined) {
    if (params?.error !== undefined)
      throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string")
    return { ...params, error: () => params.error };
  return params;
}
function optionalKeys(shape) {
  return Object.keys(shape).filter((k) => {
    return shape[k]._zod.optin === "optional" && shape[k]._zod.optout === "optional";
  });
}
var NUMBER_FORMAT_RANGES = {
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-340282346638528860000000000000000000000, 340282346638528860000000000000000000000],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
};
function pick(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const newShape = {};
      for (const key in mask) {
        if (!(key in currDef.shape)) {
          throw new Error(`Unrecognized key: "${key}"`);
        }
        if (!mask[key])
          continue;
        newShape[key] = currDef.shape[key];
      }
      assignProp(this, "shape", newShape);
      return newShape;
    },
    checks: []
  });
  return clone(schema, def);
}
function omit(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const newShape = { ...schema._zod.def.shape };
      for (const key in mask) {
        if (!(key in currDef.shape)) {
          throw new Error(`Unrecognized key: "${key}"`);
        }
        if (!mask[key])
          continue;
        delete newShape[key];
      }
      assignProp(this, "shape", newShape);
      return newShape;
    },
    checks: []
  });
  return clone(schema, def);
}
function extend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to extend: expected a plain object");
  }
  const checks = schema._zod.def.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    const existingShape = schema._zod.def.shape;
    for (const key in shape) {
      if (Object.getOwnPropertyDescriptor(existingShape, key) !== undefined) {
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
      }
    }
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const _shape = { ...schema._zod.def.shape, ...shape };
      assignProp(this, "shape", _shape);
      return _shape;
    }
  });
  return clone(schema, def);
}
function safeExtend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to safeExtend: expected a plain object");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const _shape = { ...schema._zod.def.shape, ...shape };
      assignProp(this, "shape", _shape);
      return _shape;
    }
  });
  return clone(schema, def);
}
function merge(a, b) {
  if (a._zod.def.checks?.length) {
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  }
  const def = mergeDefs(a._zod.def, {
    get shape() {
      const _shape = { ...a._zod.def.shape, ...b._zod.def.shape };
      assignProp(this, "shape", _shape);
      return _shape;
    },
    get catchall() {
      return b._zod.def.catchall;
    },
    checks: b._zod.def.checks ?? []
  });
  return clone(a, def);
}
function partial(Class, schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".partial() cannot be used on object schemas containing refinements");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const oldShape = schema._zod.def.shape;
      const shape = { ...oldShape };
      if (mask) {
        for (const key in mask) {
          if (!(key in oldShape)) {
            throw new Error(`Unrecognized key: "${key}"`);
          }
          if (!mask[key])
            continue;
          shape[key] = Class ? new Class({
            type: "optional",
            innerType: oldShape[key]
          }) : oldShape[key];
        }
      } else {
        for (const key in oldShape) {
          shape[key] = Class ? new Class({
            type: "optional",
            innerType: oldShape[key]
          }) : oldShape[key];
        }
      }
      assignProp(this, "shape", shape);
      return shape;
    },
    checks: []
  });
  return clone(schema, def);
}
function required(Class, schema, mask) {
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const oldShape = schema._zod.def.shape;
      const shape = { ...oldShape };
      if (mask) {
        for (const key in mask) {
          if (!(key in shape)) {
            throw new Error(`Unrecognized key: "${key}"`);
          }
          if (!mask[key])
            continue;
          shape[key] = new Class({
            type: "nonoptional",
            innerType: oldShape[key]
          });
        }
      } else {
        for (const key in oldShape) {
          shape[key] = new Class({
            type: "nonoptional",
            innerType: oldShape[key]
          });
        }
      }
      assignProp(this, "shape", shape);
      return shape;
    }
  });
  return clone(schema, def);
}
function aborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function explicitlyAborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue === false) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path, issues) {
  return issues.map((iss) => {
    var _a;
    (_a = iss).path ?? (_a.path = []);
    iss.path.unshift(path);
    return iss;
  });
}
function unwrapMessage(message) {
  return typeof message === "string" ? message : message?.message;
}
function finalizeIssue(iss, ctx, config) {
  const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
  const { inst: _inst, continue: _continue, input: _input, ...rest } = iss;
  rest.path ?? (rest.path = []);
  rest.message = message;
  if (ctx?.reportInput) {
    rest.input = _input;
  }
  return rest;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input))
    return "array";
  if (typeof input === "string")
    return "string";
  return "unknown";
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return {
      message: iss,
      code: "custom",
      input,
      inst
    };
  }
  return { ...iss };
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/errors.js
var initializer = (inst, def) => {
  inst.name = "$ZodError";
  Object.defineProperty(inst, "_zod", {
    value: inst._zod,
    enumerable: false
  });
  Object.defineProperty(inst, "issues", {
    value: def,
    enumerable: false
  });
  inst.message = JSON.stringify(def, jsonStringifyReplacer, 2);
  Object.defineProperty(inst, "toString", {
    value: () => inst.message,
    enumerable: false
  });
};
var $ZodError = $constructor("$ZodError", initializer);
var $ZodRealError = $constructor("$ZodError", initializer, { Parent: Error });
function flattenError(error, mapper = (issue) => issue.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error.issues) {
    if (sub.path.length > 0) {
      fieldErrors[sub.path[0]] = fieldErrors[sub.path[0]] || [];
      fieldErrors[sub.path[0]].push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error, mapper = (issue) => issue.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error, path = []) => {
    for (const issue of error.issues) {
      if (issue.code === "invalid_union" && issue.errors.length) {
        issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
      } else if (issue.code === "invalid_key") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else if (issue.code === "invalid_element") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else {
        const fullpath = [...path, ...issue.path];
        if (fullpath.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < fullpath.length) {
            const el = fullpath[i];
            const terminal = i === fullpath.length - 1;
            if (!terminal) {
              curr[el] = curr[el] || { _errors: [] };
            } else {
              curr[el] = curr[el] || { _errors: [] };
              curr[el]._errors.push(mapper(issue));
            }
            curr = curr[el];
            i++;
          }
        }
      }
    }
  };
  processError(error);
  return fieldErrors;
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/parse.js
var _parse = (_Err) => (schema, value, _ctx, _params) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  if (result.issues.length) {
    const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
    captureStackTrace(e, _params?.callee);
    throw e;
  }
  return result.value;
};
var _parseAsync = (_Err) => async (schema, value, _ctx, params) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  if (result.issues.length) {
    const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
    captureStackTrace(e, params?.callee);
    throw e;
  }
  return result.value;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length ? {
    success: false,
    error: new (_Err ?? $ZodError)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  } : { success: true, data: result.value };
};
var safeParse = /* @__PURE__ */ _safeParse($ZodRealError);
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length ? {
    success: false,
    error: new _Err(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  } : { success: true, data: result.value };
};
var safeParseAsync = /* @__PURE__ */ _safeParseAsync($ZodRealError);
var _encode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _parse(_Err)(schema, value, ctx);
};
var _decode = (_Err) => (schema, value, _ctx) => {
  return _parse(_Err)(schema, value, _ctx);
};
var _encodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _parseAsync(_Err)(schema, value, ctx);
};
var _decodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _parseAsync(_Err)(schema, value, _ctx);
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};
// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/regexes.js
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{26}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
var uuid = (version) => {
  if (!version)
    return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
  return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
var email = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-\.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
function emoji() {
  return new RegExp(_emoji, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|::|([0-9a-fA-F]{1,4})?::([0-9a-fA-F]{1,4}:?){0,6})\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^[A-Za-z0-9_-]*$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
var date = /* @__PURE__ */ new RegExp(`^${dateSource}$`);
function timeSource(args) {
  const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  const regex = typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
  return regex;
}
function time(args) {
  return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
  const time = timeSource({ precision: args.precision });
  const opts = ["Z"];
  if (args.local)
    opts.push("");
  if (args.offset)
    opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  const timeRegex = `${time}(?:${opts.join("|")})`;
  return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var string = (params) => {
  const regex = params ? `[\\s\\S]{${params?.minimum ?? 0},${params?.maximum ?? ""}}` : `[\\s\\S]*`;
  return new RegExp(`^${regex}$`);
};
var integer = /^-?\d+$/;
var number = /^-?\d+(?:\.\d+)?$/;
var boolean = /^(?:true|false)$/i;
var _null = /^null$/i;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;

// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/checks.js
var $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
  var _a;
  inst._zod ?? (inst._zod = {});
  inst._zod.def = def;
  (_a = inst._zod).onattach ?? (_a.onattach = []);
});
var numericOriginMap = {
  number: "number",
  bigint: "bigint",
  object: "date"
};
var $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    const curr = (def.inclusive ? bag.maximum : bag.exclusiveMaximum) ?? Number.POSITIVE_INFINITY;
    if (def.value < curr) {
      if (def.inclusive)
        bag.maximum = def.value;
      else
        bag.exclusiveMaximum = def.value;
    }
  });
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
      return;
    }
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    const curr = (def.inclusive ? bag.minimum : bag.exclusiveMinimum) ?? Number.NEGATIVE_INFINITY;
    if (def.value > curr) {
      if (def.inclusive)
        bag.minimum = def.value;
      else
        bag.exclusiveMinimum = def.value;
    }
  });
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
      return;
    }
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.onattach.push((inst) => {
    var _a;
    (_a = inst._zod.bag).multipleOf ?? (_a.multipleOf = def.value);
  });
  inst._zod.check = (payload) => {
    if (typeof payload.value !== typeof def.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    const isMultiple = typeof payload.value === "bigint" ? payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0;
    if (isMultiple)
      return;
    payload.issues.push({
      origin: typeof payload.value,
      code: "not_multiple_of",
      divisor: def.value,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
  $ZodCheck.init(inst, def);
  def.format = def.format || "float64";
  const isInt = def.format?.includes("int");
  const origin = isInt ? "int" : "number";
  const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.format = def.format;
    bag.minimum = minimum;
    bag.maximum = maximum;
    if (isInt)
      bag.pattern = integer;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    if (isInt) {
      if (!Number.isInteger(input)) {
        payload.issues.push({
          expected: origin,
          format: def.format,
          code: "invalid_type",
          continue: false,
          input,
          inst
        });
        return;
      }
      if (!Number.isSafeInteger(input)) {
        if (input > 0) {
          payload.issues.push({
            input,
            code: "too_big",
            maximum: Number.MAX_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        } else {
          payload.issues.push({
            input,
            code: "too_small",
            minimum: Number.MIN_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        }
        return;
      }
    }
    if (input < minimum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_small",
        minimum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
    if (input > maximum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_big",
        maximum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const curr = inst._zod.bag.maximum ?? Number.POSITIVE_INFINITY;
    if (def.maximum < curr)
      inst._zod.bag.maximum = def.maximum;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length <= def.maximum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: def.maximum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const curr = inst._zod.bag.minimum ?? Number.NEGATIVE_INFINITY;
    if (def.minimum > curr)
      inst._zod.bag.minimum = def.minimum;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length >= def.minimum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: def.minimum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.minimum = def.length;
    bag.maximum = def.length;
    bag.length = def.length;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length === def.length)
      return;
    const origin = getLengthableOrigin(input);
    const tooBig = length > def.length;
    payload.issues.push({
      origin,
      ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length },
      inclusive: true,
      exact: true,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
  var _a, _b;
  $ZodCheck.init(inst, def);
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.format = def.format;
    if (def.pattern) {
      bag.patterns ?? (bag.patterns = new Set);
      bag.patterns.add(def.pattern);
    }
  });
  if (def.pattern)
    (_a = inst._zod).check ?? (_a.check = (payload) => {
      def.pattern.lastIndex = 0;
      if (def.pattern.test(payload.value))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: def.format,
        input: payload.value,
        ...def.pattern ? { pattern: def.pattern.toString() } : {},
        inst,
        continue: !def.abort
      });
    });
  else
    (_b = inst._zod).check ?? (_b.check = () => {});
});
var $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    def.pattern.lastIndex = 0;
    if (def.pattern.test(payload.value))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "regex",
      input: payload.value,
      pattern: def.pattern.toString(),
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
  def.pattern ?? (def.pattern = lowercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
  def.pattern ?? (def.pattern = uppercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
  $ZodCheck.init(inst, def);
  const escapedRegex = escapeRegex(def.includes);
  const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position}}${escapedRegex}` : escapedRegex);
  def.pattern = pattern;
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.patterns ?? (bag.patterns = new Set);
    bag.patterns.add(pattern);
  });
  inst._zod.check = (payload) => {
    if (payload.value.includes(def.includes, def.position))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "includes",
      includes: def.includes,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.patterns ?? (bag.patterns = new Set);
    bag.patterns.add(pattern);
  });
  inst._zod.check = (payload) => {
    if (payload.value.startsWith(def.prefix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "starts_with",
      prefix: def.prefix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.patterns ?? (bag.patterns = new Set);
    bag.patterns.add(pattern);
  });
  inst._zod.check = (payload) => {
    if (payload.value.endsWith(def.suffix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "ends_with",
      suffix: def.suffix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    payload.value = def.tx(payload.value);
  };
});

// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/doc.js
class Doc {
  constructor(args = []) {
    this.content = [];
    this.indent = 0;
    if (this)
      this.args = args;
  }
  indented(fn) {
    this.indent += 1;
    fn(this);
    this.indent -= 1;
  }
  write(arg) {
    if (typeof arg === "function") {
      arg(this, { execution: "sync" });
      arg(this, { execution: "async" });
      return;
    }
    const content = arg;
    const lines = content.split(`
`).filter((x) => x);
    const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
    const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
    for (const line of dedented) {
      this.content.push(line);
    }
  }
  compile() {
    const F = Function;
    const args = this?.args;
    const content = this?.content ?? [``];
    const lines = [...content.map((x) => `  ${x}`)];
    return new F(...args, lines.join(`
`));
  }
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/versions.js
var version = {
  major: 4,
  minor: 4,
  patch: 3
};

// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/schemas.js
var $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
  var _a;
  inst ?? (inst = {});
  inst._zod.def = def;
  inst._zod.bag = inst._zod.bag || {};
  inst._zod.version = version;
  const checks = [...inst._zod.def.checks ?? []];
  if (inst._zod.traits.has("$ZodCheck")) {
    checks.unshift(inst);
  }
  for (const ch of checks) {
    for (const fn of ch._zod.onattach) {
      fn(inst);
    }
  }
  if (checks.length === 0) {
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred?.push(() => {
      inst._zod.run = inst._zod.parse;
    });
  } else {
    const runChecks = (payload, checks, ctx) => {
      let isAborted = aborted(payload);
      let asyncResult;
      for (const ch of checks) {
        if (ch._zod.def.when) {
          if (explicitlyAborted(payload))
            continue;
          const shouldRun = ch._zod.def.when(payload);
          if (!shouldRun)
            continue;
        } else if (isAborted) {
          continue;
        }
        const currLen = payload.issues.length;
        const _ = ch._zod.check(payload);
        if (_ instanceof Promise && ctx?.async === false) {
          throw new $ZodAsyncError;
        }
        if (asyncResult || _ instanceof Promise) {
          asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
            await _;
            const nextLen = payload.issues.length;
            if (nextLen === currLen)
              return;
            if (!isAborted)
              isAborted = aborted(payload, currLen);
          });
        } else {
          const nextLen = payload.issues.length;
          if (nextLen === currLen)
            continue;
          if (!isAborted)
            isAborted = aborted(payload, currLen);
        }
      }
      if (asyncResult) {
        return asyncResult.then(() => {
          return payload;
        });
      }
      return payload;
    };
    const handleCanaryResult = (canary, payload, ctx) => {
      if (aborted(canary)) {
        canary.aborted = true;
        return canary;
      }
      const checkResult = runChecks(payload, checks, ctx);
      if (checkResult instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
      }
      return inst._zod.parse(checkResult, ctx);
    };
    inst._zod.run = (payload, ctx) => {
      if (ctx.skipChecks) {
        return inst._zod.parse(payload, ctx);
      }
      if (ctx.direction === "backward") {
        const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
        if (canary instanceof Promise) {
          return canary.then((canary) => {
            return handleCanaryResult(canary, payload, ctx);
          });
        }
        return handleCanaryResult(canary, payload, ctx);
      }
      const result = inst._zod.parse(payload, ctx);
      if (result instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return result.then((result) => runChecks(result, checks, ctx));
      }
      return runChecks(result, checks, ctx);
    };
  }
  defineLazy(inst, "~standard", () => ({
    validate: (value) => {
      try {
        const r = safeParse(inst, value);
        return r.success ? { value: r.data } : { issues: r.error?.issues };
      } catch (_) {
        return safeParseAsync(inst, value).then((r) => r.success ? { value: r.data } : { issues: r.error?.issues });
      }
    },
    vendor: "zod",
    version: 1
  }));
});
var $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = [...inst?._zod.bag?.patterns ?? []].pop() ?? string(inst._zod.bag);
  inst._zod.parse = (payload, _) => {
    if (def.coerce)
      try {
        payload.value = String(payload.value);
      } catch (_) {}
    if (typeof payload.value === "string")
      return payload;
    payload.issues.push({
      expected: "string",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
var $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  $ZodString.init(inst, def);
});
var $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
  def.pattern ?? (def.pattern = guid);
  $ZodStringFormat.init(inst, def);
});
var $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
  if (def.version) {
    const versionMap = {
      v1: 1,
      v2: 2,
      v3: 3,
      v4: 4,
      v5: 5,
      v6: 6,
      v7: 7,
      v8: 8
    };
    const v = versionMap[def.version];
    if (v === undefined)
      throw new Error(`Invalid UUID version: "${def.version}"`);
    def.pattern ?? (def.pattern = uuid(v));
  } else
    def.pattern ?? (def.pattern = uuid());
  $ZodStringFormat.init(inst, def);
});
var $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
  def.pattern ?? (def.pattern = email);
  $ZodStringFormat.init(inst, def);
});
var $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    try {
      const trimmed = payload.value.trim();
      if (!def.normalize && def.protocol?.source === httpProtocol.source) {
        if (!/^https?:\/\//i.test(trimmed)) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid URL format",
            input: payload.value,
            inst,
            continue: !def.abort
          });
          return;
        }
      }
      const url = new URL(trimmed);
      if (def.hostname) {
        def.hostname.lastIndex = 0;
        if (!def.hostname.test(url.hostname)) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid hostname",
            pattern: def.hostname.source,
            input: payload.value,
            inst,
            continue: !def.abort
          });
        }
      }
      if (def.protocol) {
        def.protocol.lastIndex = 0;
        if (!def.protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol)) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid protocol",
            pattern: def.protocol.source,
            input: payload.value,
            inst,
            continue: !def.abort
          });
        }
      }
      if (def.normalize) {
        payload.value = url.href;
      } else {
        payload.value = trimmed;
      }
      return;
    } catch (_) {
      payload.issues.push({
        code: "invalid_format",
        format: "url",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
  def.pattern ?? (def.pattern = emoji());
  $ZodStringFormat.init(inst, def);
});
var $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
  def.pattern ?? (def.pattern = nanoid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
  def.pattern ?? (def.pattern = cuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
  def.pattern ?? (def.pattern = cuid2);
  $ZodStringFormat.init(inst, def);
});
var $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
  def.pattern ?? (def.pattern = ulid);
  $ZodStringFormat.init(inst, def);
});
var $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
  def.pattern ?? (def.pattern = xid);
  $ZodStringFormat.init(inst, def);
});
var $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
  def.pattern ?? (def.pattern = ksuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
  def.pattern ?? (def.pattern = datetime(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
  def.pattern ?? (def.pattern = date);
  $ZodStringFormat.init(inst, def);
});
var $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
  def.pattern ?? (def.pattern = time(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
  def.pattern ?? (def.pattern = duration);
  $ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
  def.pattern ?? (def.pattern = ipv4);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.format = `ipv4`;
});
var $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
  def.pattern ?? (def.pattern = ipv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.format = `ipv6`;
  inst._zod.check = (payload) => {
    try {
      new URL(`http://[${payload.value}]`);
    } catch {
      payload.issues.push({
        code: "invalid_format",
        format: "ipv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv4);
  $ZodStringFormat.init(inst, def);
});
var $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    const parts = payload.value.split("/");
    try {
      if (parts.length !== 2)
        throw new Error;
      const [address, prefix] = parts;
      if (!prefix)
        throw new Error;
      const prefixNum = Number(prefix);
      if (`${prefixNum}` !== prefix)
        throw new Error;
      if (prefixNum < 0 || prefixNum > 128)
        throw new Error;
      new URL(`http://[${address}]`);
    } catch {
      payload.issues.push({
        code: "invalid_format",
        format: "cidrv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
function isValidBase64(data) {
  if (data === "")
    return true;
  if (/\s/.test(data))
    return false;
  if (data.length % 4 !== 0)
    return false;
  try {
    atob(data);
    return true;
  } catch {
    return false;
  }
}
var $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
  def.pattern ?? (def.pattern = base64);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.contentEncoding = "base64";
  inst._zod.check = (payload) => {
    if (isValidBase64(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
function isValidBase64URL(data) {
  if (!base64url.test(data))
    return false;
  const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return isValidBase64(padded);
}
var $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
  def.pattern ?? (def.pattern = base64url);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.contentEncoding = "base64url";
  inst._zod.check = (payload) => {
    if (isValidBase64URL(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
  def.pattern ?? (def.pattern = e164);
  $ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
  try {
    const tokensParts = token.split(".");
    if (tokensParts.length !== 3)
      return false;
    const [header] = tokensParts;
    if (!header)
      return false;
    const parsedHeader = JSON.parse(atob(header));
    if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT")
      return false;
    if (!parsedHeader.alg)
      return false;
    if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm))
      return false;
    return true;
  } catch {
    return false;
  }
}
var $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidJWT(payload.value, def.alg))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = inst._zod.bag.pattern ?? number;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Number(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
      return payload;
    }
    const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? "Infinity" : undefined : undefined;
    payload.issues.push({
      expected: "number",
      code: "invalid_type",
      input,
      inst,
      ...received ? { received } : {}
    });
    return payload;
  };
});
var $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
  $ZodCheckNumberFormat.init(inst, def);
  $ZodNumber.init(inst, def);
});
var $ZodBoolean = /* @__PURE__ */ $constructor("$ZodBoolean", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = boolean;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Boolean(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "boolean")
      return payload;
    payload.issues.push({
      expected: "boolean",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodNull = /* @__PURE__ */ $constructor("$ZodNull", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = _null;
  inst._zod.values = new Set([null]);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (input === null)
      return payload;
    payload.issues.push({
      expected: "null",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload) => payload;
});
var $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    payload.issues.push({
      expected: "never",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
var $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({
        expected: "array",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = Array(input.length);
    const proms = [];
    for (let i = 0;i < input.length; i++) {
      const item = input[i];
      const result = def.element._zod.run({
        value: item,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result) => handleArrayResult(result, payload, i)));
      } else {
        handleArrayResult(result, payload, i);
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
function handlePropertyResult(result, final, key, input, isOptionalIn, isOptionalOut) {
  const isPresent = key in input;
  if (result.issues.length) {
    if (isOptionalIn && isOptionalOut && !isPresent) {
      return;
    }
    final.issues.push(...prefixIssues(key, result.issues));
  }
  if (!isPresent && !isOptionalIn) {
    if (!result.issues.length) {
      final.issues.push({
        code: "invalid_type",
        expected: "nonoptional",
        input: undefined,
        path: [key]
      });
    }
    return;
  }
  if (result.value === undefined) {
    if (isPresent) {
      final.value[key] = undefined;
    }
  } else {
    final.value[key] = result.value;
  }
}
function normalizeDef(def) {
  const keys = Object.keys(def.shape);
  for (const k of keys) {
    if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
      throw new Error(`Invalid element at key "${k}": expected a Zod schema`);
    }
  }
  const okeys = optionalKeys(def.shape);
  return {
    ...def,
    keys,
    keySet: new Set(keys),
    numKeys: keys.length,
    optionalKeys: new Set(okeys)
  };
}
function handleCatchall(proms, input, payload, ctx, def, inst) {
  const unrecognized = [];
  const keySet = def.keySet;
  const _catchall = def.catchall._zod;
  const t = _catchall.def.type;
  const isOptionalIn = _catchall.optin === "optional";
  const isOptionalOut = _catchall.optout === "optional";
  for (const key in input) {
    if (key === "__proto__")
      continue;
    if (keySet.has(key))
      continue;
    if (t === "never") {
      unrecognized.push(key);
      continue;
    }
    const r = _catchall.run({ value: input[key], issues: [] }, ctx);
    if (r instanceof Promise) {
      proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut)));
    } else {
      handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut);
    }
  }
  if (unrecognized.length) {
    payload.issues.push({
      code: "unrecognized_keys",
      keys: unrecognized,
      input,
      inst
    });
  }
  if (!proms.length)
    return payload;
  return Promise.all(proms).then(() => {
    return payload;
  });
}
var $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
  $ZodType.init(inst, def);
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  if (!desc?.get) {
    const sh = def.shape;
    Object.defineProperty(def, "shape", {
      get: () => {
        const newSh = { ...sh };
        Object.defineProperty(def, "shape", {
          value: newSh
        });
        return newSh;
      }
    });
  }
  const _normalized = cached(() => normalizeDef(def));
  defineLazy(inst._zod, "propValues", () => {
    const shape = def.shape;
    const propValues = {};
    for (const key in shape) {
      const field = shape[key]._zod;
      if (field.values) {
        propValues[key] ?? (propValues[key] = new Set);
        for (const v of field.values)
          propValues[key].add(v);
      }
    }
    return propValues;
  });
  const isObject2 = isObject;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = {};
    const proms = [];
    const shape = value.shape;
    for (const key of value.keys) {
      const el = shape[key];
      const isOptionalIn = el._zod.optin === "optional";
      const isOptionalOut = el._zod.optout === "optional";
      const r = el._zod.run({ value: input[key], issues: [] }, ctx);
      if (r instanceof Promise) {
        proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut)));
      } else {
        handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut);
      }
    }
    if (!catchall) {
      return proms.length ? Promise.all(proms).then(() => payload) : payload;
    }
    return handleCatchall(proms, input, payload, ctx, _normalized.value, inst);
  };
});
var $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
  $ZodObject.init(inst, def);
  const superParse = inst._zod.parse;
  const _normalized = cached(() => normalizeDef(def));
  const generateFastpass = (shape) => {
    const doc = new Doc(["shape", "payload", "ctx"]);
    const normalized = _normalized.value;
    const parseStr = (key) => {
      const k = esc(key);
      return `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
    };
    doc.write(`const input = payload.value;`);
    const ids = Object.create(null);
    let counter = 0;
    for (const key of normalized.keys) {
      ids[key] = `key_${counter++}`;
    }
    doc.write(`const newResult = {};`);
    for (const key of normalized.keys) {
      const id = ids[key];
      const k = esc(key);
      const schema = shape[key];
      const isOptionalIn = schema?._zod?.optin === "optional";
      const isOptionalOut = schema?._zod?.optout === "optional";
      doc.write(`const ${id} = ${parseStr(key)};`);
      if (isOptionalIn && isOptionalOut) {
        doc.write(`
        if (${id}.issues.length) {
          if (${k} in input) {
            payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
              ...iss,
              path: iss.path ? [${k}, ...iss.path] : [${k}]
            })));
          }
        }
        
        if (${id}.value === undefined) {
          if (${k} in input) {
            newResult[${k}] = undefined;
          }
        } else {
          newResult[${k}] = ${id}.value;
        }
        
      `);
      } else if (!isOptionalIn) {
        doc.write(`
        const ${id}_present = ${k} in input;
        if (${id}.issues.length) {
          payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
            ...iss,
            path: iss.path ? [${k}, ...iss.path] : [${k}]
          })));
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
        }

        if (${id}_present) {
          if (${id}.value === undefined) {
            newResult[${k}] = undefined;
          } else {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
      } else {
        doc.write(`
        if (${id}.issues.length) {
          payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
            ...iss,
            path: iss.path ? [${k}, ...iss.path] : [${k}]
          })));
        }
        
        if (${id}.value === undefined) {
          if (${k} in input) {
            newResult[${k}] = undefined;
          }
        } else {
          newResult[${k}] = ${id}.value;
        }
        
      `);
      }
    }
    doc.write(`payload.value = newResult;`);
    doc.write(`return payload;`);
    const fn = doc.compile();
    return (payload, ctx) => fn(shape, payload, ctx);
  };
  let fastpass;
  const isObject2 = isObject;
  const jit = !globalConfig.jitless;
  const allowsEval2 = allowsEval;
  const fastEnabled = jit && allowsEval2.value;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
      if (!fastpass)
        fastpass = generateFastpass(def.shape);
      payload = fastpass(payload, ctx);
      if (!catchall)
        return payload;
      return handleCatchall([], input, payload, ctx, value, inst);
    }
    return superParse(payload, ctx);
  };
});
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({
    code: "invalid_union",
    input: final.value,
    inst,
    errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  });
  return final;
}
var $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "optin", () => def.options.some((o) => o._zod.optin === "optional") ? "optional" : undefined);
  defineLazy(inst._zod, "optout", () => def.options.some((o) => o._zod.optout === "optional") ? "optional" : undefined);
  defineLazy(inst._zod, "values", () => {
    if (def.options.every((o) => o._zod.values)) {
      return new Set(def.options.flatMap((option) => Array.from(option._zod.values)));
    }
    return;
  });
  defineLazy(inst._zod, "pattern", () => {
    if (def.options.every((o) => o._zod.pattern)) {
      const patterns = def.options.map((o) => o._zod.pattern);
      return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
    }
    return;
  });
  const first = def.options.length === 1 ? def.options[0]._zod.run : null;
  inst._zod.parse = (payload, ctx) => {
    if (first) {
      return first(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({
        value: payload.value,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        if (result.issues.length === 0)
          return result;
        results.push(result);
      }
    }
    if (!async)
      return handleUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results) => {
      return handleUnionResults(results, payload, inst, ctx);
    });
  };
});
var $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    const left = def.left._zod.run({ value: input, issues: [] }, ctx);
    const right = def.right._zod.run({ value: input, issues: [] }, ctx);
    const async = left instanceof Promise || right instanceof Promise;
    if (async) {
      return Promise.all([left, right]).then(([left, right]) => {
        return handleIntersectionResults(payload, left, right);
      });
    }
    return handleIntersectionResults(payload, left, right);
  };
});
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    for (const key of sharedKeys) {
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
        };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0;index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
        };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = new Map;
  let unrecIssue;
  for (const iss of left.issues) {
    if (iss.code === "unrecognized_keys") {
      unrecIssue ?? (unrecIssue = iss);
      for (const k of iss.keys) {
        if (!unrecKeys.has(k))
          unrecKeys.set(k, {});
        unrecKeys.get(k).l = true;
      }
    } else {
      result.issues.push(iss);
    }
  }
  for (const iss of right.issues) {
    if (iss.code === "unrecognized_keys") {
      for (const k of iss.keys) {
        if (!unrecKeys.has(k))
          unrecKeys.set(k, {});
        unrecKeys.get(k).r = true;
      }
    } else {
      result.issues.push(iss);
    }
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length && unrecIssue) {
    result.issues.push({ ...unrecIssue, keys: bothKeys });
  }
  if (aborted(result))
    return result;
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    throw new Error(`Unmergable intersection. Error path: ` + `${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
var $ZodRecord = /* @__PURE__ */ $constructor("$ZodRecord", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isPlainObject(input)) {
      payload.issues.push({
        expected: "record",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    const proms = [];
    const values = def.keyType._zod.values;
    if (values) {
      payload.value = {};
      const recordKeys = new Set;
      for (const key of values) {
        if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
          recordKeys.add(typeof key === "number" ? key.toString() : key);
          const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
          if (keyResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (keyResult.issues.length) {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
            continue;
          }
          const outKey = keyResult.value;
          const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
          if (result instanceof Promise) {
            proms.push(result.then((result) => {
              if (result.issues.length) {
                payload.issues.push(...prefixIssues(key, result.issues));
              }
              payload.value[outKey] = result.value;
            }));
          } else {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }
        }
      }
      let unrecognized;
      for (const key in input) {
        if (!recordKeys.has(key)) {
          unrecognized = unrecognized ?? [];
          unrecognized.push(key);
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized
        });
      }
    } else {
      payload.value = {};
      for (const key of Reflect.ownKeys(input)) {
        if (key === "__proto__")
          continue;
        if (!Object.prototype.propertyIsEnumerable.call(input, key))
          continue;
        let keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
        if (keyResult instanceof Promise) {
          throw new Error("Async schemas not supported in object keys currently");
        }
        const checkNumericKey = typeof key === "string" && number.test(key) && keyResult.issues.length;
        if (checkNumericKey) {
          const retryResult = def.keyType._zod.run({ value: Number(key), issues: [] }, ctx);
          if (retryResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (retryResult.issues.length === 0) {
            keyResult = retryResult;
          }
        }
        if (keyResult.issues.length) {
          if (def.mode === "loose") {
            payload.value[key] = input[key];
          } else {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
          }
          continue;
        }
        const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
        if (result instanceof Promise) {
          proms.push(result.then((result) => {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[keyResult.value] = result.value;
          }));
        } else {
          if (result.issues.length) {
            payload.issues.push(...prefixIssues(key, result.issues));
          }
          payload.value[keyResult.value] = result.value;
        }
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
var $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
  $ZodType.init(inst, def);
  const values = getEnumValues(def.entries);
  const valuesSet = new Set(values);
  inst._zod.values = valuesSet;
  inst._zod.pattern = new RegExp(`^(${values.filter((k) => propertyKeyTypes.has(typeof k)).map((o) => typeof o === "string" ? escapeRegex(o) : o.toString()).join("|")})$`);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (valuesSet.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodLiteral = /* @__PURE__ */ $constructor("$ZodLiteral", (inst, def) => {
  $ZodType.init(inst, def);
  if (def.values.length === 0) {
    throw new Error("Cannot create literal schema with no valid values");
  }
  const values = new Set(def.values);
  inst._zod.values = values;
  inst._zod.pattern = new RegExp(`^(${def.values.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$`);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (values.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values: def.values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    const _out = def.transform(payload.value, payload);
    if (ctx.async) {
      const output = _out instanceof Promise ? _out : Promise.resolve(_out);
      return output.then((output) => {
        payload.value = output;
        payload.fallback = true;
        return payload;
      });
    }
    if (_out instanceof Promise) {
      throw new $ZodAsyncError;
    }
    payload.value = _out;
    payload.fallback = true;
    return payload;
  };
});
function handleOptionalResult(result, input) {
  if (input === undefined && (result.issues.length || result.fallback)) {
    return { issues: [], value: undefined };
  }
  return result;
}
var $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  inst._zod.optout = "optional";
  defineLazy(inst._zod, "values", () => {
    return def.innerType._zod.values ? new Set([...def.innerType._zod.values, undefined]) : undefined;
  });
  defineLazy(inst._zod, "pattern", () => {
    const pattern = def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (def.innerType._zod.optin === "optional") {
      const input = payload.value;
      const result = def.innerType._zod.run(payload, ctx);
      if (result instanceof Promise)
        return result.then((r) => handleOptionalResult(r, input));
      return handleOptionalResult(result, input);
    }
    if (payload.value === undefined) {
      return payload;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  defineLazy(inst._zod, "pattern", () => def.innerType._zod.pattern);
  inst._zod.parse = (payload, ctx) => {
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "optin", () => def.innerType._zod.optin);
  defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
  defineLazy(inst._zod, "pattern", () => {
    const pattern = def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : undefined;
  });
  defineLazy(inst._zod, "values", () => {
    return def.innerType._zod.values ? new Set([...def.innerType._zod.values, null]) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === null)
      return payload;
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
      return payload;
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleDefaultResult(result, def));
    }
    return handleDefaultResult(result, def);
  };
});
function handleDefaultResult(payload, def) {
  if (payload.value === undefined) {
    payload.value = def.defaultValue;
  }
  return payload;
}
var $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "values", () => {
    const v = def.innerType._zod.values;
    return v ? new Set([...v].filter((x) => x !== undefined)) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleNonOptionalResult(result, inst));
    }
    return handleNonOptionalResult(result, inst);
  };
});
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === undefined) {
    payload.issues.push({
      code: "invalid_type",
      expected: "nonoptional",
      input: payload.value,
      inst
    });
  }
  return payload;
}
var $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => {
        payload.value = result.value;
        if (result.issues.length) {
          payload.value = def.catchValue({
            ...payload,
            error: {
              issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
            },
            input: payload.value
          });
          payload.issues = [];
          payload.fallback = true;
        }
        return payload;
      });
    }
    payload.value = result.value;
    if (result.issues.length) {
      payload.value = def.catchValue({
        ...payload,
        error: {
          issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
        },
        input: payload.value
      });
      payload.issues = [];
      payload.fallback = true;
    }
    return payload;
  };
});
var $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "values", () => def.in._zod.values);
  defineLazy(inst._zod, "optin", () => def.in._zod.optin);
  defineLazy(inst._zod, "optout", () => def.out._zod.optout);
  defineLazy(inst._zod, "propValues", () => def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right) => handlePipeResult(right, def.in, ctx));
      }
      return handlePipeResult(right, def.in, ctx);
    }
    const left = def.in._zod.run(payload, ctx);
    if (left instanceof Promise) {
      return left.then((left) => handlePipeResult(left, def.out, ctx));
    }
    return handlePipeResult(left, def.out, ctx);
  };
});
function handlePipeResult(left, next, ctx) {
  if (left.issues.length) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues, fallback: left.fallback }, ctx);
}
var $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "propValues", () => def.innerType._zod.propValues);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  defineLazy(inst._zod, "optin", () => def.innerType?._zod?.optin);
  defineLazy(inst._zod, "optout", () => def.innerType?._zod?.optout);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then(handleReadonlyResult);
    }
    return handleReadonlyResult(result);
  };
});
function handleReadonlyResult(payload) {
  payload.value = Object.freeze(payload.value);
  return payload;
}
var $ZodLazy = /* @__PURE__ */ $constructor("$ZodLazy", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "innerType", () => {
    const d = def;
    if (!d._cachedInner)
      d._cachedInner = def.getter();
    return d._cachedInner;
  });
  defineLazy(inst._zod, "pattern", () => inst._zod.innerType?._zod?.pattern);
  defineLazy(inst._zod, "propValues", () => inst._zod.innerType?._zod?.propValues);
  defineLazy(inst._zod, "optin", () => inst._zod.innerType?._zod?.optin ?? undefined);
  defineLazy(inst._zod, "optout", () => inst._zod.innerType?._zod?.optout ?? undefined);
  inst._zod.parse = (payload, ctx) => {
    const inner = inst._zod.innerType;
    return inner._zod.run(payload, ctx);
  };
});
var $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
  $ZodCheck.init(inst, def);
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _) => {
    return payload;
  };
  inst._zod.check = (payload) => {
    const input = payload.value;
    const r = def.fn(input);
    if (r instanceof Promise) {
      return r.then((r) => handleRefineResult(r, payload, input, inst));
    }
    handleRefineResult(r, payload, input, inst);
    return;
  };
});
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = {
      code: "custom",
      input,
      inst,
      path: [...inst._zod.def.path ?? []],
      continue: !inst._zod.def.abort
    };
    if (inst._zod.def.params)
      _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}
// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/registries.js
var _a2;
var $output = Symbol("ZodOutput");
var $input = Symbol("ZodInput");

class $ZodRegistry {
  constructor() {
    this._map = new WeakMap;
    this._idmap = new Map;
  }
  add(schema, ..._meta) {
    const meta = _meta[0];
    this._map.set(schema, meta);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.set(meta.id, schema);
    }
    return this;
  }
  clear() {
    this._map = new WeakMap;
    this._idmap = new Map;
    return this;
  }
  remove(schema) {
    const meta = this._map.get(schema);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.delete(meta.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : undefined;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
}
function registry() {
  return new $ZodRegistry;
}
(_a2 = globalThis).__zod_globalRegistry ?? (_a2.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/api.js
function _string(Class, params) {
  return new Class({
    type: "string",
    ...normalizeParams(params)
  });
}
function _email(Class, params) {
  return new Class({
    type: "string",
    format: "email",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _guid(Class, params) {
  return new Class({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuid(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuidv4(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v4",
    ...normalizeParams(params)
  });
}
function _uuidv6(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v6",
    ...normalizeParams(params)
  });
}
function _uuidv7(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v7",
    ...normalizeParams(params)
  });
}
function _url(Class, params) {
  return new Class({
    type: "string",
    format: "url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _emoji2(Class, params) {
  return new Class({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _nanoid(Class, params) {
  return new Class({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid(Class, params) {
  return new Class({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid2(Class, params) {
  return new Class({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ulid(Class, params) {
  return new Class({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _xid(Class, params) {
  return new Class({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ksuid(Class, params) {
  return new Class({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv4(Class, params) {
  return new Class({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv6(Class, params) {
  return new Class({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv4(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv6(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64(Class, params) {
  return new Class({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64url(Class, params) {
  return new Class({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _e164(Class, params) {
  return new Class({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _jwt(Class, params) {
  return new Class({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _isoDateTime(Class, params) {
  return new Class({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: false,
    local: false,
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDate(Class, params) {
  return new Class({
    type: "string",
    format: "date",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _isoTime(Class, params) {
  return new Class({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDuration(Class, params) {
  return new Class({
    type: "string",
    format: "duration",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _number(Class, params) {
  return new Class({
    type: "number",
    checks: [],
    ...normalizeParams(params)
  });
}
function _int(Class, params) {
  return new Class({
    type: "number",
    check: "number_format",
    abort: false,
    format: "safeint",
    ...normalizeParams(params)
  });
}
function _boolean(Class, params) {
  return new Class({
    type: "boolean",
    ...normalizeParams(params)
  });
}
function _null2(Class, params) {
  return new Class({
    type: "null",
    ...normalizeParams(params)
  });
}
function _unknown(Class) {
  return new Class({
    type: "unknown"
  });
}
function _never(Class, params) {
  return new Class({
    type: "never",
    ...normalizeParams(params)
  });
}
function _lt(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _lte(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _gt(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _gte(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _multipleOf(value, params) {
  return new $ZodCheckMultipleOf({
    check: "multiple_of",
    ...normalizeParams(params),
    value
  });
}
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({
    check: "max_length",
    ...normalizeParams(params),
    maximum
  });
  return ch;
}
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({
    check: "min_length",
    ...normalizeParams(params),
    minimum
  });
}
function _length(length, params) {
  return new $ZodCheckLengthEquals({
    check: "length_equals",
    ...normalizeParams(params),
    length
  });
}
function _regex(pattern, params) {
  return new $ZodCheckRegex({
    check: "string_format",
    format: "regex",
    ...normalizeParams(params),
    pattern
  });
}
function _lowercase(params) {
  return new $ZodCheckLowerCase({
    check: "string_format",
    format: "lowercase",
    ...normalizeParams(params)
  });
}
function _uppercase(params) {
  return new $ZodCheckUpperCase({
    check: "string_format",
    format: "uppercase",
    ...normalizeParams(params)
  });
}
function _includes(includes, params) {
  return new $ZodCheckIncludes({
    check: "string_format",
    format: "includes",
    ...normalizeParams(params),
    includes
  });
}
function _startsWith(prefix, params) {
  return new $ZodCheckStartsWith({
    check: "string_format",
    format: "starts_with",
    ...normalizeParams(params),
    prefix
  });
}
function _endsWith(suffix, params) {
  return new $ZodCheckEndsWith({
    check: "string_format",
    format: "ends_with",
    ...normalizeParams(params),
    suffix
  });
}
function _overwrite(tx) {
  return new $ZodCheckOverwrite({
    check: "overwrite",
    tx
  });
}
function _normalize(form) {
  return _overwrite((input) => input.normalize(form));
}
function _trim() {
  return _overwrite((input) => input.trim());
}
function _toLowerCase() {
  return _overwrite((input) => input.toLowerCase());
}
function _toUpperCase() {
  return _overwrite((input) => input.toUpperCase());
}
function _slugify() {
  return _overwrite((input) => slugify(input));
}
function _array(Class, element, params) {
  return new Class({
    type: "array",
    element,
    ...normalizeParams(params)
  });
}
function _refine(Class, fn, _params) {
  const schema = new Class({
    type: "custom",
    check: "custom",
    fn,
    ...normalizeParams(_params)
  });
  return schema;
}
function _superRefine(fn, params) {
  const ch = _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        _issue.input ?? (_issue.input = payload.value);
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  }, params);
  return ch;
}
function _check(fn, params) {
  const ch = new $ZodCheck({
    check: "custom",
    ...normalizeParams(params)
  });
  ch._zod.check = fn;
  return ch;
}
// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/to-json-schema.js
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4")
    target = "draft-04";
  if (target === "draft-7")
    target = "draft-07";
  return {
    processors: params.processors ?? {},
    metadataRegistry: params?.metadata ?? globalRegistry,
    target,
    unrepresentable: params?.unrepresentable ?? "throw",
    override: params?.override ?? (() => {}),
    io: params?.io ?? "output",
    counter: 0,
    seen: new Map,
    cycles: params?.cycles ?? "ref",
    reused: params?.reused ?? "inline",
    external: params?.external ?? undefined
  };
}
function process(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: undefined, path: _params.path };
  ctx.seen.set(schema, result);
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = {
      ..._params,
      schemaPath: [..._params.schemaPath, schema],
      path: _params.path
    };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref)
        result.ref = parent;
      process(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta = ctx.metadataRegistry.get(schema);
  if (meta)
    Object.assign(result.schema, meta);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && "_prefault" in result.schema)
    (_a = result.schema).default ?? (_a.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const idToSchema = new Map;
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id) => id);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${id}` };
    }
    if (entry[1] === root) {
      return { ref: "#" };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + defId };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId)
      seen.defId = defId;
    const schema = seen.schema;
    for (const key in schema) {
      delete schema[key];
    }
    schema.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error("Cycle detected: " + `#/${seen.cycle?.join("/")}/<root>` + '\n\nSet the `cycles` parameter to `"ref"` to resolve cyclical schemas with defs.');
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
        continue;
      }
    }
  }
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null)
      return;
    const schema = seen.def ?? seen.schema;
    const _cached = { ...schema };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema.allOf = schema.allOf ?? [];
        schema.allOf.push(refSchema);
      } else {
        Object.assign(schema, refSchema);
      }
      Object.assign(schema, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (!(key in _cached)) {
            delete schema[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema) {
            if (key === "$ref" || key === "allOf")
              continue;
            if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema[key];
            }
          }
        }
      }
    }
    ctx.override({
      zodSchema,
      jsonSchema: schema,
      path: seen.path ?? []
    });
  };
  for (const entry of [...ctx.seen.entries()].reverse()) {
    flattenRef(entry[0]);
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {}
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id)
      throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  Object.assign(result, root.def ?? root.schema);
  const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
  if (rootMetaId !== undefined && result.id === rootMetaId)
    delete result.id;
  const defs = ctx.external?.defs ?? {};
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (seen.def && seen.defId) {
      if (seen.def.id === seen.defId)
        delete seen.def.id;
      defs[seen.defId] = seen.def;
    }
  }
  if (ctx.external) {} else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", {
      value: {
        ...schema["~standard"],
        jsonSchema: {
          input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
          output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
        }
      },
      enumerable: false,
      writable: false
    });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: new Set };
  if (ctx.seen.has(_schema))
    return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform")
    return true;
  if (def.type === "array")
    return isTransforming(def.element, ctx);
  if (def.type === "set")
    return isTransforming(def.valueType, ctx);
  if (def.type === "lazy")
    return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    if (_schema._zod.traits.has("$ZodCodec"))
      return true;
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx))
        return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx))
        return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item of def.items) {
      if (isTransforming(item, ctx))
        return true;
    }
    if (def.rest && isTransforming(def.rest, ctx))
      return true;
    return false;
  }
  return false;
}
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  process(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  process(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/core/json-schema-processors.js
var formatMap = {
  guid: "uuid",
  url: "uri",
  datetime: "date-time",
  json_string: "json-string",
  regex: ""
};
var stringProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  json.type = "string";
  const { minimum, maximum, format, patterns, contentEncoding } = schema._zod.bag;
  if (typeof minimum === "number")
    json.minLength = minimum;
  if (typeof maximum === "number")
    json.maxLength = maximum;
  if (format) {
    json.format = formatMap[format] ?? format;
    if (json.format === "")
      delete json.format;
    if (format === "time") {
      delete json.format;
    }
  }
  if (contentEncoding)
    json.contentEncoding = contentEncoding;
  if (patterns && patterns.size > 0) {
    const regexes = [...patterns];
    if (regexes.length === 1)
      json.pattern = regexes[0].source;
    else if (regexes.length > 1) {
      json.allOf = [
        ...regexes.map((regex) => ({
          ...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
          pattern: regex.source
        }))
      ];
    }
  }
};
var numberProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  const { minimum, maximum, format, multipleOf, exclusiveMaximum, exclusiveMinimum } = schema._zod.bag;
  if (typeof format === "string" && format.includes("int"))
    json.type = "integer";
  else
    json.type = "number";
  const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
  const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
  const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
  if (exMin) {
    if (legacy) {
      json.minimum = exclusiveMinimum;
      json.exclusiveMinimum = true;
    } else {
      json.exclusiveMinimum = exclusiveMinimum;
    }
  } else if (typeof minimum === "number") {
    json.minimum = minimum;
  }
  if (exMax) {
    if (legacy) {
      json.maximum = exclusiveMaximum;
      json.exclusiveMaximum = true;
    } else {
      json.exclusiveMaximum = exclusiveMaximum;
    }
  } else if (typeof maximum === "number") {
    json.maximum = maximum;
  }
  if (typeof multipleOf === "number")
    json.multipleOf = multipleOf;
};
var booleanProcessor = (_schema, _ctx, json, _params) => {
  json.type = "boolean";
};
var nullProcessor = (_schema, ctx, json, _params) => {
  if (ctx.target === "openapi-3.0") {
    json.type = "string";
    json.nullable = true;
    json.enum = [null];
  } else {
    json.type = "null";
  }
};
var neverProcessor = (_schema, _ctx, json, _params) => {
  json.not = {};
};
var unknownProcessor = (_schema, _ctx, _json, _params) => {};
var enumProcessor = (schema, _ctx, json, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.every((v) => typeof v === "number"))
    json.type = "number";
  if (values.every((v) => typeof v === "string"))
    json.type = "string";
  json.enum = values;
};
var literalProcessor = (schema, ctx, json, _params) => {
  const def = schema._zod.def;
  const vals = [];
  for (const val of def.values) {
    if (val === undefined) {
      if (ctx.unrepresentable === "throw") {
        throw new Error("Literal `undefined` cannot be represented in JSON Schema");
      }
    } else if (typeof val === "bigint") {
      if (ctx.unrepresentable === "throw") {
        throw new Error("BigInt literals cannot be represented in JSON Schema");
      } else {
        vals.push(Number(val));
      }
    } else {
      vals.push(val);
    }
  }
  if (vals.length === 0) {} else if (vals.length === 1) {
    const val = vals[0];
    json.type = val === null ? "null" : typeof val;
    if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") {
      json.enum = [val];
    } else {
      json.const = val;
    }
  } else {
    if (vals.every((v) => typeof v === "number"))
      json.type = "number";
    if (vals.every((v) => typeof v === "string"))
      json.type = "string";
    if (vals.every((v) => typeof v === "boolean"))
      json.type = "boolean";
    if (vals.every((v) => v === null))
      json.type = "null";
    json.enum = vals;
  }
};
var customProcessor = (_schema, ctx, _json, _params) => {
  if (ctx.unrepresentable === "throw") {
    throw new Error("Custom types cannot be represented in JSON Schema");
  }
};
var transformProcessor = (_schema, ctx, _json, _params) => {
  if (ctx.unrepresentable === "throw") {
    throw new Error("Transforms cannot be represented in JSON Schema");
  }
};
var arrayProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = schema._zod.bag;
  if (typeof minimum === "number")
    json.minItems = minimum;
  if (typeof maximum === "number")
    json.maxItems = maximum;
  json.type = "array";
  json.items = process(def.element, ctx, {
    ...params,
    path: [...params.path, "items"]
  });
};
var objectProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  json.properties = {};
  const shape = def.shape;
  for (const key in shape) {
    json.properties[key] = process(shape[key], ctx, {
      ...params,
      path: [...params.path, "properties", key]
    });
  }
  const allKeys = new Set(Object.keys(shape));
  const requiredKeys = new Set([...allKeys].filter((key) => {
    const v = def.shape[key]._zod;
    if (ctx.io === "input") {
      return v.optin === undefined;
    } else {
      return v.optout === undefined;
    }
  }));
  if (requiredKeys.size > 0) {
    json.required = Array.from(requiredKeys);
  }
  if (def.catchall?._zod.def.type === "never") {
    json.additionalProperties = false;
  } else if (!def.catchall) {
    if (ctx.io === "output")
      json.additionalProperties = false;
  } else if (def.catchall) {
    json.additionalProperties = process(def.catchall, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
};
var unionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => process(x, ctx, {
    ...params,
    path: [...params.path, isExclusive ? "oneOf" : "anyOf", i]
  }));
  if (isExclusive) {
    json.oneOf = options;
  } else {
    json.anyOf = options;
  }
};
var intersectionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const a = process(def.left, ctx, {
    ...params,
    path: [...params.path, "allOf", 0]
  });
  const b = process(def.right, ctx, {
    ...params,
    path: [...params.path, "allOf", 1]
  });
  const isSimpleIntersection = (val) => ("allOf" in val) && Object.keys(val).length === 1;
  const allOf = [
    ...isSimpleIntersection(a) ? a.allOf : [a],
    ...isSimpleIntersection(b) ? b.allOf : [b]
  ];
  json.allOf = allOf;
};
var recordProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  const keyType = def.keyType;
  const keyBag = keyType._zod.bag;
  const patterns = keyBag?.patterns;
  if (def.mode === "loose" && patterns && patterns.size > 0) {
    const valueSchema = process(def.valueType, ctx, {
      ...params,
      path: [...params.path, "patternProperties", "*"]
    });
    json.patternProperties = {};
    for (const pattern of patterns) {
      json.patternProperties[pattern.source] = valueSchema;
    }
  } else {
    if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
      json.propertyNames = process(def.keyType, ctx, {
        ...params,
        path: [...params.path, "propertyNames"]
      });
    }
    json.additionalProperties = process(def.valueType, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
  const keyValues = keyType._zod.values;
  if (keyValues) {
    const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
    if (validKeyValues.length > 0) {
      json.required = validKeyValues;
    }
  }
};
var nullableProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const inner = process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json.nullable = true;
  } else {
    json.anyOf = [inner, { type: "null" }];
  }
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var defaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.default = JSON.parse(JSON.stringify(def.defaultValue));
};
var prefaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io === "input")
    json._prefault = JSON.parse(JSON.stringify(def.defaultValue));
};
var catchProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(undefined);
  } catch {
    throw new Error("Dynamic catch values are not supported in JSON Schema");
  }
  json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const inIsTransform = def.in._zod.traits.has("$ZodTransform");
  const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
  process(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.readOnly = true;
};
var optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var lazyProcessor = (schema, ctx, _json, params) => {
  const innerType = schema._zod.innerType;
  process(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/classic/iso.js
var ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
  $ZodISODateTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function datetime2(params) {
  return _isoDateTime(ZodISODateTime, params);
}
var ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
  $ZodISODate.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function date2(params) {
  return _isoDate(ZodISODate, params);
}
var ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
  $ZodISOTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function time2(params) {
  return _isoTime(ZodISOTime, params);
}
var ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
  $ZodISODuration.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function duration2(params) {
  return _isoDuration(ZodISODuration, params);
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/classic/errors.js
var initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  Object.defineProperties(inst, {
    format: {
      value: (mapper) => formatError(inst, mapper)
    },
    flatten: {
      value: (mapper) => flattenError(inst, mapper)
    },
    addIssue: {
      value: (issue) => {
        inst.issues.push(issue);
        inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
      }
    },
    addIssues: {
      value: (issues) => {
        inst.issues.push(...issues);
        inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
      }
    },
    isEmpty: {
      get() {
        return inst.issues.length === 0;
      }
    }
  });
};
var ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer2, {
  Parent: Error
});

// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/classic/parse.js
var parse3 = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync2 = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse2 = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync2 = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

// ../../../../../ts-spaces/katalog-orderan/node_modules/zod/v4/classic/schemas.js
var _installedGroups = /* @__PURE__ */ new WeakMap;
function _installLazyMethods(inst, group, methods) {
  const proto = Object.getPrototypeOf(inst);
  let installed = _installedGroups.get(proto);
  if (!installed) {
    installed = new Set;
    _installedGroups.set(proto, installed);
  }
  if (installed.has(group))
    return;
  installed.add(group);
  for (const key in methods) {
    const fn = methods[key];
    Object.defineProperty(proto, key, {
      configurable: true,
      enumerable: false,
      get() {
        const bound = fn.bind(this);
        Object.defineProperty(this, key, {
          configurable: true,
          writable: true,
          enumerable: true,
          value: bound
        });
        return bound;
      },
      set(v) {
        Object.defineProperty(this, key, {
          configurable: true,
          writable: true,
          enumerable: true,
          value: v
        });
      }
    });
  }
}
var ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
  $ZodType.init(inst, def);
  Object.assign(inst["~standard"], {
    jsonSchema: {
      input: createStandardJSONSchemaMethod(inst, "input"),
      output: createStandardJSONSchemaMethod(inst, "output")
    }
  });
  inst.toJSONSchema = createToJSONSchemaMethod(inst, {});
  inst.def = def;
  inst.type = def.type;
  Object.defineProperty(inst, "_def", { value: def });
  inst.parse = (data, params) => parse3(inst, data, params, { callee: inst.parse });
  inst.safeParse = (data, params) => safeParse2(inst, data, params);
  inst.parseAsync = async (data, params) => parseAsync2(inst, data, params, { callee: inst.parseAsync });
  inst.safeParseAsync = async (data, params) => safeParseAsync2(inst, data, params);
  inst.spa = inst.safeParseAsync;
  inst.encode = (data, params) => encode(inst, data, params);
  inst.decode = (data, params) => decode(inst, data, params);
  inst.encodeAsync = async (data, params) => encodeAsync(inst, data, params);
  inst.decodeAsync = async (data, params) => decodeAsync(inst, data, params);
  inst.safeEncode = (data, params) => safeEncode(inst, data, params);
  inst.safeDecode = (data, params) => safeDecode(inst, data, params);
  inst.safeEncodeAsync = async (data, params) => safeEncodeAsync(inst, data, params);
  inst.safeDecodeAsync = async (data, params) => safeDecodeAsync(inst, data, params);
  _installLazyMethods(inst, "ZodType", {
    check(...chks) {
      const def = this.def;
      return this.clone(mergeDefs(def, {
        checks: [
          ...def.checks ?? [],
          ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)
        ]
      }), { parent: true });
    },
    with(...chks) {
      return this.check(...chks);
    },
    clone(def, params) {
      return clone(this, def, params);
    },
    brand() {
      return this;
    },
    register(reg, meta) {
      reg.add(this, meta);
      return this;
    },
    refine(check, params) {
      return this.check(refine(check, params));
    },
    superRefine(refinement, params) {
      return this.check(superRefine(refinement, params));
    },
    overwrite(fn) {
      return this.check(_overwrite(fn));
    },
    optional() {
      return optional(this);
    },
    exactOptional() {
      return exactOptional(this);
    },
    nullable() {
      return nullable(this);
    },
    nullish() {
      return optional(nullable(this));
    },
    nonoptional(params) {
      return nonoptional(this, params);
    },
    array() {
      return array(this);
    },
    or(arg) {
      return union([this, arg]);
    },
    and(arg) {
      return intersection(this, arg);
    },
    transform(tx) {
      return pipe(this, transform(tx));
    },
    default(d) {
      return _default(this, d);
    },
    prefault(d) {
      return prefault(this, d);
    },
    catch(params) {
      return _catch(this, params);
    },
    pipe(target) {
      return pipe(this, target);
    },
    readonly() {
      return readonly(this);
    },
    describe(description) {
      const cl = this.clone();
      globalRegistry.add(cl, { description });
      return cl;
    },
    meta(...args) {
      if (args.length === 0)
        return globalRegistry.get(this);
      const cl = this.clone();
      globalRegistry.add(cl, args[0]);
      return cl;
    },
    isOptional() {
      return this.safeParse(undefined).success;
    },
    isNullable() {
      return this.safeParse(null).success;
    },
    apply(fn) {
      return fn(this);
    }
  });
  Object.defineProperty(inst, "description", {
    get() {
      return globalRegistry.get(inst)?.description;
    },
    configurable: true
  });
  return inst;
});
var _ZodString = /* @__PURE__ */ $constructor("_ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
  const bag = inst._zod.bag;
  inst.format = bag.format ?? null;
  inst.minLength = bag.minimum ?? null;
  inst.maxLength = bag.maximum ?? null;
  _installLazyMethods(inst, "_ZodString", {
    regex(...args) {
      return this.check(_regex(...args));
    },
    includes(...args) {
      return this.check(_includes(...args));
    },
    startsWith(...args) {
      return this.check(_startsWith(...args));
    },
    endsWith(...args) {
      return this.check(_endsWith(...args));
    },
    min(...args) {
      return this.check(_minLength(...args));
    },
    max(...args) {
      return this.check(_maxLength(...args));
    },
    length(...args) {
      return this.check(_length(...args));
    },
    nonempty(...args) {
      return this.check(_minLength(1, ...args));
    },
    lowercase(params) {
      return this.check(_lowercase(params));
    },
    uppercase(params) {
      return this.check(_uppercase(params));
    },
    trim() {
      return this.check(_trim());
    },
    normalize(...args) {
      return this.check(_normalize(...args));
    },
    toLowerCase() {
      return this.check(_toLowerCase());
    },
    toUpperCase() {
      return this.check(_toUpperCase());
    },
    slugify() {
      return this.check(_slugify());
    }
  });
});
var ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  _ZodString.init(inst, def);
  inst.email = (params) => inst.check(_email(ZodEmail, params));
  inst.url = (params) => inst.check(_url(ZodURL, params));
  inst.jwt = (params) => inst.check(_jwt(ZodJWT, params));
  inst.emoji = (params) => inst.check(_emoji2(ZodEmoji, params));
  inst.guid = (params) => inst.check(_guid(ZodGUID, params));
  inst.uuid = (params) => inst.check(_uuid(ZodUUID, params));
  inst.uuidv4 = (params) => inst.check(_uuidv4(ZodUUID, params));
  inst.uuidv6 = (params) => inst.check(_uuidv6(ZodUUID, params));
  inst.uuidv7 = (params) => inst.check(_uuidv7(ZodUUID, params));
  inst.nanoid = (params) => inst.check(_nanoid(ZodNanoID, params));
  inst.guid = (params) => inst.check(_guid(ZodGUID, params));
  inst.cuid = (params) => inst.check(_cuid(ZodCUID, params));
  inst.cuid2 = (params) => inst.check(_cuid2(ZodCUID2, params));
  inst.ulid = (params) => inst.check(_ulid(ZodULID, params));
  inst.base64 = (params) => inst.check(_base64(ZodBase64, params));
  inst.base64url = (params) => inst.check(_base64url(ZodBase64URL, params));
  inst.xid = (params) => inst.check(_xid(ZodXID, params));
  inst.ksuid = (params) => inst.check(_ksuid(ZodKSUID, params));
  inst.ipv4 = (params) => inst.check(_ipv4(ZodIPv4, params));
  inst.ipv6 = (params) => inst.check(_ipv6(ZodIPv6, params));
  inst.cidrv4 = (params) => inst.check(_cidrv4(ZodCIDRv4, params));
  inst.cidrv6 = (params) => inst.check(_cidrv6(ZodCIDRv6, params));
  inst.e164 = (params) => inst.check(_e164(ZodE164, params));
  inst.datetime = (params) => inst.check(datetime2(params));
  inst.date = (params) => inst.check(date2(params));
  inst.time = (params) => inst.check(time2(params));
  inst.duration = (params) => inst.check(duration2(params));
});
function string2(params) {
  return _string(ZodString, params);
}
var ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  _ZodString.init(inst, def);
});
var ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
  $ZodEmail.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
  $ZodGUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
  $ZodUUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
  $ZodURL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
  $ZodEmoji.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
  $ZodNanoID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
  $ZodCUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
  $ZodCUID2.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
  $ZodULID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
  $ZodXID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
  $ZodKSUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
  $ZodIPv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
  $ZodIPv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
  $ZodCIDRv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
  $ZodCIDRv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
  $ZodBase64.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
  $ZodBase64URL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
  $ZodE164.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
  $ZodJWT.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNumber = /* @__PURE__ */ $constructor("ZodNumber", (inst, def) => {
  $ZodNumber.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
  _installLazyMethods(inst, "ZodNumber", {
    gt(value, params) {
      return this.check(_gt(value, params));
    },
    gte(value, params) {
      return this.check(_gte(value, params));
    },
    min(value, params) {
      return this.check(_gte(value, params));
    },
    lt(value, params) {
      return this.check(_lt(value, params));
    },
    lte(value, params) {
      return this.check(_lte(value, params));
    },
    max(value, params) {
      return this.check(_lte(value, params));
    },
    int(params) {
      return this.check(int(params));
    },
    safe(params) {
      return this.check(int(params));
    },
    positive(params) {
      return this.check(_gt(0, params));
    },
    nonnegative(params) {
      return this.check(_gte(0, params));
    },
    negative(params) {
      return this.check(_lt(0, params));
    },
    nonpositive(params) {
      return this.check(_lte(0, params));
    },
    multipleOf(value, params) {
      return this.check(_multipleOf(value, params));
    },
    step(value, params) {
      return this.check(_multipleOf(value, params));
    },
    finite() {
      return this;
    }
  });
  const bag = inst._zod.bag;
  inst.minValue = Math.max(bag.minimum ?? Number.NEGATIVE_INFINITY, bag.exclusiveMinimum ?? Number.NEGATIVE_INFINITY) ?? null;
  inst.maxValue = Math.min(bag.maximum ?? Number.POSITIVE_INFINITY, bag.exclusiveMaximum ?? Number.POSITIVE_INFINITY) ?? null;
  inst.isInt = (bag.format ?? "").includes("int") || Number.isSafeInteger(bag.multipleOf ?? 0.5);
  inst.isFinite = true;
  inst.format = bag.format ?? null;
});
function number2(params) {
  return _number(ZodNumber, params);
}
var ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
  $ZodNumberFormat.init(inst, def);
  ZodNumber.init(inst, def);
});
function int(params) {
  return _int(ZodNumberFormat, params);
}
var ZodBoolean = /* @__PURE__ */ $constructor("ZodBoolean", (inst, def) => {
  $ZodBoolean.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean2(params) {
  return _boolean(ZodBoolean, params);
}
var ZodNull = /* @__PURE__ */ $constructor("ZodNull", (inst, def) => {
  $ZodNull.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullProcessor(inst, ctx, json, params);
});
function _null3(params) {
  return _null2(ZodNull, params);
}
var ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
  $ZodUnknown.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
  return _unknown(ZodUnknown);
}
var ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
  $ZodNever.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
  return _never(ZodNever, params);
}
var ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
  $ZodArray.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
  inst.element = def.element;
  _installLazyMethods(inst, "ZodArray", {
    min(n, params) {
      return this.check(_minLength(n, params));
    },
    nonempty(params) {
      return this.check(_minLength(1, params));
    },
    max(n, params) {
      return this.check(_maxLength(n, params));
    },
    length(n, params) {
      return this.check(_length(n, params));
    },
    unwrap() {
      return this.element;
    }
  });
});
function array(element, params) {
  return _array(ZodArray, element, params);
}
var ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
  $ZodObjectJIT.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
  defineLazy(inst, "shape", () => {
    return def.shape;
  });
  _installLazyMethods(inst, "ZodObject", {
    keyof() {
      return _enum(Object.keys(this._zod.def.shape));
    },
    catchall(catchall) {
      return this.clone({ ...this._zod.def, catchall });
    },
    passthrough() {
      return this.clone({ ...this._zod.def, catchall: unknown() });
    },
    loose() {
      return this.clone({ ...this._zod.def, catchall: unknown() });
    },
    strict() {
      return this.clone({ ...this._zod.def, catchall: never() });
    },
    strip() {
      return this.clone({ ...this._zod.def, catchall: undefined });
    },
    extend(incoming) {
      return extend(this, incoming);
    },
    safeExtend(incoming) {
      return safeExtend(this, incoming);
    },
    merge(other) {
      return merge(this, other);
    },
    pick(mask) {
      return pick(this, mask);
    },
    omit(mask) {
      return omit(this, mask);
    },
    partial(...args) {
      return partial(ZodOptional, this, args[0]);
    },
    required(...args) {
      return required(ZodNonOptional, this, args[0]);
    }
  });
});
function object(shape, params) {
  const def = {
    type: "object",
    shape: shape ?? {},
    ...normalizeParams(params)
  };
  return new ZodObject(def);
}
var ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
  $ZodUnion.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
  inst.options = def.options;
});
function union(options, params) {
  return new ZodUnion({
    type: "union",
    options,
    ...normalizeParams(params)
  });
}
var ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
  $ZodIntersection.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
  return new ZodIntersection({
    type: "intersection",
    left,
    right
  });
}
var ZodRecord = /* @__PURE__ */ $constructor("ZodRecord", (inst, def) => {
  $ZodRecord.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
  inst.keyType = def.keyType;
  inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
  if (!valueType || !valueType._zod) {
    return new ZodRecord({
      type: "record",
      keyType: string2(),
      valueType: keyType,
      ...normalizeParams(valueType)
    });
  }
  return new ZodRecord({
    type: "record",
    keyType,
    valueType,
    ...normalizeParams(params)
  });
}
var ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
  $ZodEnum.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
  inst.enum = def.entries;
  inst.options = Object.values(def.entries);
  const keys = new Set(Object.keys(def.entries));
  inst.extract = (values, params) => {
    const newEntries = {};
    for (const value of values) {
      if (keys.has(value)) {
        newEntries[value] = def.entries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
  inst.exclude = (values, params) => {
    const newEntries = { ...def.entries };
    for (const value of values) {
      if (keys.has(value)) {
        delete newEntries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
});
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({
    type: "enum",
    entries,
    ...normalizeParams(params)
  });
}
var ZodLiteral = /* @__PURE__ */ $constructor("ZodLiteral", (inst, def) => {
  $ZodLiteral.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
  inst.values = new Set(def.values);
  Object.defineProperty(inst, "value", {
    get() {
      if (def.values.length > 1) {
        throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
      }
      return def.values[0];
    }
  });
});
function literal(value, params) {
  return new ZodLiteral({
    type: "literal",
    values: Array.isArray(value) ? value : [value],
    ...normalizeParams(params)
  });
}
var ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
  $ZodTransform.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
  inst._zod.parse = (payload, _ctx) => {
    if (_ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        _issue.input ?? (_issue.input = payload.value);
        _issue.inst ?? (_issue.inst = inst);
        payload.issues.push(issue(_issue));
      }
    };
    const output = def.transform(payload.value, payload);
    if (output instanceof Promise) {
      return output.then((output) => {
        payload.value = output;
        payload.fallback = true;
        return payload;
      });
    }
    payload.value = output;
    payload.fallback = true;
    return payload;
  };
});
function transform(fn) {
  return new ZodTransform({
    type: "transform",
    transform: fn
  });
}
var ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
  return new ZodOptional({
    type: "optional",
    innerType
  });
}
var ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
  $ZodExactOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
  return new ZodExactOptional({
    type: "optional",
    innerType
  });
}
var ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
  $ZodNullable.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
  return new ZodNullable({
    type: "nullable",
    innerType
  });
}
var ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
  $ZodDefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
  return new ZodDefault({
    type: "default",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
  $ZodPrefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
  return new ZodPrefault({
    type: "prefault",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
  $ZodNonOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
  return new ZodNonOptional({
    type: "nonoptional",
    innerType,
    ...normalizeParams(params)
  });
}
var ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
  $ZodCatch.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
  return new ZodCatch({
    type: "catch",
    innerType,
    catchValue: typeof catchValue === "function" ? catchValue : () => catchValue
  });
}
var ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
  $ZodPipe.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
  inst.in = def.in;
  inst.out = def.out;
});
function pipe(in_, out) {
  return new ZodPipe({
    type: "pipe",
    in: in_,
    out
  });
}
var ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
  $ZodReadonly.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
  return new ZodReadonly({
    type: "readonly",
    innerType
  });
}
var ZodLazy = /* @__PURE__ */ $constructor("ZodLazy", (inst, def) => {
  $ZodLazy.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => lazyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.getter();
});
function lazy(getter) {
  return new ZodLazy({
    type: "lazy",
    getter
  });
}
var ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
  $ZodCustom.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
  return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
  return _superRefine(fn, params);
}
function json(params) {
  const jsonSchema = lazy(() => {
    return union([string2(params), number2(), boolean2(), _null3(), array(jsonSchema), record(string2(), jsonSchema)]);
  });
  return jsonSchema;
}
// ../../../../../ts-spaces/katalog-orderan/node_modules/@hatch/space-sdk/dist/server-contract.js
var ACTION_BRAND = "@hatch/space-sdk/action/v1";
var LEGACY_ACTION_BRAND = Symbol.for("@hatch/space-sdk/action");
function createDefineAction() {
  return function defineAction(spec) {
    return {
      __brand: ACTION_BRAND,
      request: spec.request,
      response: spec.response,
      ...spec.description !== undefined ? { description: spec.description } : {},
      ...spec.privileged !== undefined ? { privileged: spec.privileged } : {},
      handler: spec.handler
    };
  };
}
// ../../../../../ts-spaces/katalog-orderan/node_modules/drizzle-orm/entity.js
var entityKind = Symbol.for("drizzle:entityKind");
var hasOwnEntityKind = Symbol.for("drizzle:hasOwnEntityKind");
function is(value, type) {
  if (!value || typeof value !== "object") {
    return false;
  }
  if (value instanceof type) {
    return true;
  }
  if (!Object.prototype.hasOwnProperty.call(type, entityKind)) {
    throw new Error(`Class "${type.name ?? "<unknown>"}" doesn't look like a Drizzle entity. If this is incorrect and the class is provided by Drizzle, please report this as a bug.`);
  }
  let cls = Object.getPrototypeOf(value).constructor;
  if (cls) {
    while (cls) {
      if (entityKind in cls && cls[entityKind] === type[entityKind]) {
        return true;
      }
      cls = Object.getPrototypeOf(cls);
    }
  }
  return false;
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/drizzle-orm/column.js
class Column {
  constructor(table, config) {
    this.table = table;
    this.config = config;
    this.name = config.name;
    this.keyAsName = config.keyAsName;
    this.notNull = config.notNull;
    this.default = config.default;
    this.defaultFn = config.defaultFn;
    this.onUpdateFn = config.onUpdateFn;
    this.hasDefault = config.hasDefault;
    this.primary = config.primaryKey;
    this.isUnique = config.isUnique;
    this.uniqueName = config.uniqueName;
    this.uniqueType = config.uniqueType;
    this.dataType = config.dataType;
    this.columnType = config.columnType;
    this.generated = config.generated;
    this.generatedIdentity = config.generatedIdentity;
  }
  static [entityKind] = "Column";
  name;
  keyAsName;
  primary;
  notNull;
  default;
  defaultFn;
  onUpdateFn;
  hasDefault;
  isUnique;
  uniqueName;
  uniqueType;
  dataType;
  columnType;
  enumValues = undefined;
  generated = undefined;
  generatedIdentity = undefined;
  config;
  mapFromDriverValue(value) {
    return value;
  }
  mapToDriverValue(value) {
    return value;
  }
  shouldDisableInsert() {
    return this.config.generated !== undefined && this.config.generated.type !== "byDefault";
  }
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/drizzle-orm/table.utils.js
var TableName = Symbol.for("drizzle:Name");

// ../../../../../ts-spaces/katalog-orderan/node_modules/drizzle-orm/tracing-utils.js
function iife(fn, ...args) {
  return fn(...args);
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/drizzle-orm/pg-core/columns/enum.js
var isPgEnumSym = Symbol.for("drizzle:isPgEnum");
function isPgEnum(obj) {
  return !!obj && typeof obj === "function" && isPgEnumSym in obj && obj[isPgEnumSym] === true;
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/drizzle-orm/subquery.js
class Subquery {
  static [entityKind] = "Subquery";
  constructor(sql, fields, alias, isWith = false, usedTables = []) {
    this._ = {
      brand: "Subquery",
      sql,
      selectedFields: fields,
      alias,
      isWith,
      usedTables
    };
  }
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/drizzle-orm/version.js
var version2 = "0.45.2";

// ../../../../../ts-spaces/katalog-orderan/node_modules/drizzle-orm/tracing.js
var otel;
var rawTracer;
var tracer = {
  startActiveSpan(name, fn) {
    if (!otel) {
      return fn();
    }
    if (!rawTracer) {
      rawTracer = otel.trace.getTracer("drizzle-orm", version2);
    }
    return iife((otel2, rawTracer2) => rawTracer2.startActiveSpan(name, (span) => {
      try {
        return fn(span);
      } catch (e) {
        span.setStatus({
          code: otel2.SpanStatusCode.ERROR,
          message: e instanceof Error ? e.message : "Unknown error"
        });
        throw e;
      } finally {
        span.end();
      }
    }), otel, rawTracer);
  }
};

// ../../../../../ts-spaces/katalog-orderan/node_modules/drizzle-orm/view-common.js
var ViewBaseConfig = Symbol.for("drizzle:ViewBaseConfig");

// ../../../../../ts-spaces/katalog-orderan/node_modules/drizzle-orm/table.js
var Schema = Symbol.for("drizzle:Schema");
var Columns = Symbol.for("drizzle:Columns");
var ExtraConfigColumns = Symbol.for("drizzle:ExtraConfigColumns");
var OriginalName = Symbol.for("drizzle:OriginalName");
var BaseName = Symbol.for("drizzle:BaseName");
var IsAlias = Symbol.for("drizzle:IsAlias");
var ExtraConfigBuilder = Symbol.for("drizzle:ExtraConfigBuilder");
var IsDrizzleTable = Symbol.for("drizzle:IsDrizzleTable");

class Table {
  static [entityKind] = "Table";
  static Symbol = {
    Name: TableName,
    Schema,
    OriginalName,
    Columns,
    ExtraConfigColumns,
    BaseName,
    IsAlias,
    ExtraConfigBuilder
  };
  [TableName];
  [OriginalName];
  [Schema];
  [Columns];
  [ExtraConfigColumns];
  [BaseName];
  [IsAlias] = false;
  [IsDrizzleTable] = true;
  [ExtraConfigBuilder] = undefined;
  constructor(name, schema, baseName) {
    this[TableName] = this[OriginalName] = name;
    this[Schema] = schema;
    this[BaseName] = baseName;
  }
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/drizzle-orm/sql/sql.js
function isSQLWrapper(value) {
  return value !== null && value !== undefined && typeof value.getSQL === "function";
}
function mergeQueries(queries) {
  const result = { sql: "", params: [] };
  for (const query of queries) {
    result.sql += query.sql;
    result.params.push(...query.params);
    if (query.typings?.length) {
      if (!result.typings) {
        result.typings = [];
      }
      result.typings.push(...query.typings);
    }
  }
  return result;
}

class StringChunk {
  static [entityKind] = "StringChunk";
  value;
  constructor(value) {
    this.value = Array.isArray(value) ? value : [value];
  }
  getSQL() {
    return new SQL([this]);
  }
}

class SQL {
  constructor(queryChunks) {
    this.queryChunks = queryChunks;
    for (const chunk of queryChunks) {
      if (is(chunk, Table)) {
        const schemaName = chunk[Table.Symbol.Schema];
        this.usedTables.push(schemaName === undefined ? chunk[Table.Symbol.Name] : schemaName + "." + chunk[Table.Symbol.Name]);
      }
    }
  }
  static [entityKind] = "SQL";
  decoder = noopDecoder;
  shouldInlineParams = false;
  usedTables = [];
  append(query) {
    this.queryChunks.push(...query.queryChunks);
    return this;
  }
  toQuery(config) {
    return tracer.startActiveSpan("drizzle.buildSQL", (span) => {
      const query = this.buildQueryFromSourceParams(this.queryChunks, config);
      span?.setAttributes({
        "drizzle.query.text": query.sql,
        "drizzle.query.params": JSON.stringify(query.params)
      });
      return query;
    });
  }
  buildQueryFromSourceParams(chunks, _config) {
    const config = Object.assign({}, _config, {
      inlineParams: _config.inlineParams || this.shouldInlineParams,
      paramStartIndex: _config.paramStartIndex || { value: 0 }
    });
    const {
      casing,
      escapeName,
      escapeParam,
      prepareTyping,
      inlineParams,
      paramStartIndex
    } = config;
    return mergeQueries(chunks.map((chunk) => {
      if (is(chunk, StringChunk)) {
        return { sql: chunk.value.join(""), params: [] };
      }
      if (is(chunk, Name)) {
        return { sql: escapeName(chunk.value), params: [] };
      }
      if (chunk === undefined) {
        return { sql: "", params: [] };
      }
      if (Array.isArray(chunk)) {
        const result = [new StringChunk("(")];
        for (const [i, p] of chunk.entries()) {
          result.push(p);
          if (i < chunk.length - 1) {
            result.push(new StringChunk(", "));
          }
        }
        result.push(new StringChunk(")"));
        return this.buildQueryFromSourceParams(result, config);
      }
      if (is(chunk, SQL)) {
        return this.buildQueryFromSourceParams(chunk.queryChunks, {
          ...config,
          inlineParams: inlineParams || chunk.shouldInlineParams
        });
      }
      if (is(chunk, Table)) {
        const schemaName = chunk[Table.Symbol.Schema];
        const tableName = chunk[Table.Symbol.Name];
        return {
          sql: schemaName === undefined || chunk[IsAlias] ? escapeName(tableName) : escapeName(schemaName) + "." + escapeName(tableName),
          params: []
        };
      }
      if (is(chunk, Column)) {
        const columnName = casing.getColumnCasing(chunk);
        if (_config.invokeSource === "indexes") {
          return { sql: escapeName(columnName), params: [] };
        }
        const schemaName = chunk.table[Table.Symbol.Schema];
        return {
          sql: chunk.table[IsAlias] || schemaName === undefined ? escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName) : escapeName(schemaName) + "." + escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName),
          params: []
        };
      }
      if (is(chunk, View)) {
        const schemaName = chunk[ViewBaseConfig].schema;
        const viewName = chunk[ViewBaseConfig].name;
        return {
          sql: schemaName === undefined || chunk[ViewBaseConfig].isAlias ? escapeName(viewName) : escapeName(schemaName) + "." + escapeName(viewName),
          params: []
        };
      }
      if (is(chunk, Param)) {
        if (is(chunk.value, Placeholder)) {
          return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
        }
        const mappedValue = chunk.value === null ? null : chunk.encoder.mapToDriverValue(chunk.value);
        if (is(mappedValue, SQL)) {
          return this.buildQueryFromSourceParams([mappedValue], config);
        }
        if (inlineParams) {
          return { sql: this.mapInlineParam(mappedValue, config), params: [] };
        }
        let typings = ["none"];
        if (prepareTyping) {
          typings = [prepareTyping(chunk.encoder)];
        }
        return { sql: escapeParam(paramStartIndex.value++, mappedValue), params: [mappedValue], typings };
      }
      if (is(chunk, Placeholder)) {
        return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
      }
      if (is(chunk, SQL.Aliased) && chunk.fieldAlias !== undefined) {
        return { sql: escapeName(chunk.fieldAlias), params: [] };
      }
      if (is(chunk, Subquery)) {
        if (chunk._.isWith) {
          return { sql: escapeName(chunk._.alias), params: [] };
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk._.sql,
          new StringChunk(") "),
          new Name(chunk._.alias)
        ], config);
      }
      if (isPgEnum(chunk)) {
        if (chunk.schema) {
          return { sql: escapeName(chunk.schema) + "." + escapeName(chunk.enumName), params: [] };
        }
        return { sql: escapeName(chunk.enumName), params: [] };
      }
      if (isSQLWrapper(chunk)) {
        if (chunk.shouldOmitSQLParens?.()) {
          return this.buildQueryFromSourceParams([chunk.getSQL()], config);
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk.getSQL(),
          new StringChunk(")")
        ], config);
      }
      if (inlineParams) {
        return { sql: this.mapInlineParam(chunk, config), params: [] };
      }
      return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
    }));
  }
  mapInlineParam(chunk, { escapeString }) {
    if (chunk === null) {
      return "null";
    }
    if (typeof chunk === "number" || typeof chunk === "boolean") {
      return chunk.toString();
    }
    if (typeof chunk === "string") {
      return escapeString(chunk);
    }
    if (typeof chunk === "object") {
      const mappedValueAsString = chunk.toString();
      if (mappedValueAsString === "[object Object]") {
        return escapeString(JSON.stringify(chunk));
      }
      return escapeString(mappedValueAsString);
    }
    throw new Error("Unexpected param value: " + chunk);
  }
  getSQL() {
    return this;
  }
  as(alias) {
    if (alias === undefined) {
      return this;
    }
    return new SQL.Aliased(this, alias);
  }
  mapWith(decoder) {
    this.decoder = typeof decoder === "function" ? { mapFromDriverValue: decoder } : decoder;
    return this;
  }
  inlineParams() {
    this.shouldInlineParams = true;
    return this;
  }
  if(condition) {
    return condition ? this : undefined;
  }
}

class Name {
  constructor(value) {
    this.value = value;
  }
  static [entityKind] = "Name";
  brand;
  getSQL() {
    return new SQL([this]);
  }
}
var noopDecoder = {
  mapFromDriverValue: (value) => value
};
var noopEncoder = {
  mapToDriverValue: (value) => value
};
var noopMapper = {
  ...noopDecoder,
  ...noopEncoder
};

class Param {
  constructor(value, encoder = noopEncoder) {
    this.value = value;
    this.encoder = encoder;
  }
  static [entityKind] = "Param";
  brand;
  getSQL() {
    return new SQL([this]);
  }
}
function sql(strings, ...params) {
  const queryChunks = [];
  if (params.length > 0 || strings.length > 0 && strings[0] !== "") {
    queryChunks.push(new StringChunk(strings[0]));
  }
  for (const [paramIndex, param2] of params.entries()) {
    queryChunks.push(param2, new StringChunk(strings[paramIndex + 1]));
  }
  return new SQL(queryChunks);
}
((sql2) => {
  function empty() {
    return new SQL([]);
  }
  sql2.empty = empty;
  function fromList(list) {
    return new SQL(list);
  }
  sql2.fromList = fromList;
  function raw(str) {
    return new SQL([new StringChunk(str)]);
  }
  sql2.raw = raw;
  function join(chunks, separator) {
    const result = [];
    for (const [i, chunk] of chunks.entries()) {
      if (i > 0 && separator !== undefined) {
        result.push(separator);
      }
      result.push(chunk);
    }
    return new SQL(result);
  }
  sql2.join = join;
  function identifier(value) {
    return new Name(value);
  }
  sql2.identifier = identifier;
  function placeholder2(name2) {
    return new Placeholder(name2);
  }
  sql2.placeholder = placeholder2;
  function param2(value, encoder) {
    return new Param(value, encoder);
  }
  sql2.param = param2;
})(sql || (sql = {}));
((SQL2) => {

  class Aliased {
    constructor(sql2, fieldAlias) {
      this.sql = sql2;
      this.fieldAlias = fieldAlias;
    }
    static [entityKind] = "SQL.Aliased";
    isSelectionField = false;
    getSQL() {
      return this.sql;
    }
    clone() {
      return new Aliased(this.sql, this.fieldAlias);
    }
  }
  SQL2.Aliased = Aliased;
})(SQL || (SQL = {}));

class Placeholder {
  constructor(name2) {
    this.name = name2;
  }
  static [entityKind] = "Placeholder";
  getSQL() {
    return new SQL([this]);
  }
}
var IsDrizzleView = Symbol.for("drizzle:IsDrizzleView");

class View {
  static [entityKind] = "View";
  [ViewBaseConfig];
  [IsDrizzleView] = true;
  constructor({ name: name2, schema, selectedFields, query }) {
    this[ViewBaseConfig] = {
      name: name2,
      originalName: name2,
      schema,
      selectedFields,
      query,
      isExisting: !query,
      isAlias: false
    };
  }
  getSQL() {
    return new SQL([this]);
  }
}
Column.prototype.getSQL = function() {
  return new SQL([this]);
};
Table.prototype.getSQL = function() {
  return new SQL([this]);
};
Subquery.prototype.getSQL = function() {
  return new SQL([this]);
};

// ../../../../../ts-spaces/katalog-orderan/node_modules/@hatch/space-sdk/dist/saved_product_lists.js
var SAVED_PRODUCT_LISTS_OWNER_ONLY_CODE = "saved_product_lists_owner_only";
var SAVED_PRODUCT_LISTS_UNAVAILABLE_BRAND = "@hatch/space-sdk/SavedProductListsUnavailableError/v1";

class SavedProductListsUnavailableError extends Error {
  __brand = SAVED_PRODUCT_LISTS_UNAVAILABLE_BRAND;
  code = SAVED_PRODUCT_LISTS_OWNER_ONLY_CODE;
  constructor(message = "Live saved products are available only to the Space owner", options) {
    super(message, options);
    this.name = "SavedProductListsUnavailableError";
  }
  static is(value) {
    if (value instanceof SavedProductListsUnavailableError)
      return true;
    return typeof value === "object" && value !== null && value.__brand === SAVED_PRODUCT_LISTS_UNAVAILABLE_BRAND;
  }
}
var CHECKED_FIELDS = ["name", "price", "sale_price", "currency"];
function sameSave(a, b) {
  return a.product.citation_id !== undefined && a.product.citation_id === b.product.citation_id && a.product.url === b.product.url && a.savedAt !== null && a.savedAt === b.savedAt;
}
function mergeSavedProductListsCache(previous, next) {
  if (!previous)
    return next;
  return {
    lists: next.lists.map((list) => {
      const earlier = previous.lists.find((candidate) => candidate.list === list.list);
      if (!earlier)
        return list;
      return {
        ...list,
        items: list.items.map((item) => {
          if (item.product.type !== "catalog" || item.price !== "saved" && item.price !== "refreshing") {
            return item;
          }
          const checked = earlier.items.find((candidate) => (candidate.price === "current" || candidate.price === "cached") && sameSave(candidate, item));
          if (!checked)
            return item;
          const product = { ...item.product };
          for (const field of CHECKED_FIELDS) {
            if (checked.product[field] === undefined)
              delete product[field];
            else
              product[field] = checked.product[field];
          }
          return { ...item, product, price: "cached" };
        })
      };
    })
  };
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/@hatch/space-sdk/dist/saved_products_action.js
var MAX_LISTS = 20;
var MAX_LIST_NAME_BYTES = 256;
var CACHE_TABLE = "hatch_saved_products";
var IMAGE_KEY = /^saved-products\/[0-9a-f]{64}\.img$/;
var IMAGE_CONTENT_TYPES = new Set(["image/png", "image/jpeg", "image/gif", "image/webp"]);
var MAX_COMMIT_ATTEMPTS = 5;
var displayMessage = string2().refine((message) => message.trim().length > 0);
var savedProductsMessagesSchema = object({
  currentPrice: displayMessage,
  lastCheckedPrice: displayMessage,
  savedPrice: displayMessage,
  snapshotNotice: displayMessage,
  unavailableNotice: displayMessage,
  ownerSharedCopyNotice: displayMessage
});
var ENGLISH_MESSAGES = {
  currentPrice: "Current price",
  lastCheckedPrice: "Last checked price",
  savedPrice: "Saved price",
  snapshotNotice: "These are the saved products from the owner's last visit; prices may have changed since.",
  unavailableNotice: "Saved products aren't available in this copy.",
  ownerSharedCopyNotice: "This is your shared copy. Open the original Space in Muse to see live saved products."
};
var SAVED_PRODUCTS_REQUEST_SCHEMA = object({}).strict();
var PRODUCT_SCHEMA = object({
  type: _enum(["catalog", "marketplace", "browser"]),
  url: string2(),
  name: string2(),
  image_url: string2().nullable().optional(),
  citation_id: string2().optional(),
  product_id: string2().optional(),
  provider: string2().optional(),
  retailer_name: string2().optional(),
  brand: string2().optional(),
  price: string2().optional(),
  sale_price: string2().optional(),
  currency: string2().optional()
}).catchall(json());
var SAVED_PRODUCTS_RESPONSE_SCHEMA = object({
  lists: array(object({
    list: string2(),
    missing: boolean2(),
    items: array(object({
      product: PRODUCT_SCHEMA,
      image: string2().nullable(),
      priceLabel: string2().nullable()
    }))
  })),
  snapshotAt: string2().nullable(),
  notice: string2().nullable()
});
function savedProductsActionFor() {
  const defineAction = createDefineAction();
  return function savedProductsAction(options) {
    const configured = options?.messages;
    const messages = configured === "en" ? ENGLISH_MESSAGES : authoredMessages(configured);
    const selection = selectionOf(options);
    return defineAction({
      request: SAVED_PRODUCTS_REQUEST_SCHEMA,
      response: SAVED_PRODUCTS_RESPONSE_SCHEMA,
      description: "Returns the owner's saved product lists for this page: live for the owner, and the owner's last saved copy for anyone else.",
      handler: (ctx) => readSavedProducts(ctx, selection, messages)
    });
  };
}
function authoredMessages(configured) {
  const result = savedProductsMessagesSchema.safeParse(configured);
  if (!result.success) {
    throw new TypeError(`savedProductsAction requires messages: "en" for an English Space or all six display messages in the Space's language`);
  }
  return result.data;
}
function selectionOf(options) {
  if (options.lists === undefined)
    return { key: "declared", lists: [] };
  const lists = [...options.lists];
  if (lists.length === 0 || lists.length > MAX_LISTS) {
    throw new TypeError("savedProductsAction takes 1 to 20 list names");
  }
  const encoder = new TextEncoder;
  for (const name of lists) {
    if (typeof name !== "string" || name.length === 0 || encoder.encode(name).length > MAX_LIST_NAME_BYTES) {
      throw new TypeError("savedProductsAction takes list names of 1 to 256 UTF-8 bytes");
    }
  }
  if (new Set(lists).size !== lists.length) {
    throw new TypeError("savedProductsAction takes unique list names");
  }
  return { key: `lists:${JSON.stringify(lists)}`, lists };
}
async function readSavedProducts(ctx, selection, messages) {
  const startedMs = Date.now();
  let live;
  try {
    live = await ctx.tool.saved_product_lists(selection.lists);
  } catch (error) {
    if (!SavedProductListsUnavailableError.is(error))
      throw error;
    return savedCopy(ctx, selection, messages);
  }
  const lists = await commitLiveRead(ctx, selection, live, startedMs);
  return {
    lists: await publicLists(ctx, lists, { live: true, messages }),
    snapshotAt: null,
    notice: null
  };
}
async function savedCopy(ctx, selection, messages) {
  const ownerCopy = ctx.viewer?.source === "cloudflare" && ctx.viewer.isOwner === true;
  const unavailable = { lists: [], snapshotAt: null, notice: ownerCopy ? messages.ownerSharedCopyNotice : messages.unavailableNotice };
  const declared = ctx.savedProductLists;
  const names = selection.lists.length === 0 ? declared : selection.lists;
  if (declared === undefined || names === undefined || names.some((name) => !declared.includes(name))) {
    return unavailable;
  }
  const db = ctx.db();
  const row = await cacheTableExists(db) ? await readRow(db, selection) : null;
  if (row === null)
    return unavailable;
  const saved = new Map(row.lists.lists.map((list) => [list.list, list]));
  const lists = names.flatMap((name) => saved.get(name) ?? []);
  if (lists.length === 0)
    return unavailable;
  return {
    lists: await publicLists(ctx, { lists }, { live: false, messages }),
    snapshotAt: row.readAt,
    notice: ownerCopy ? messages.ownerSharedCopyNotice : messages.snapshotNotice
  };
}
async function commitLiveRead(ctx, selection, live, startedMs) {
  const db = ctx.db();
  await db.run(sql`CREATE TABLE IF NOT EXISTS hatch_saved_products (
      selection TEXT PRIMARY KEY NOT NULL,
      revision INTEGER NOT NULL,
      started_ms INTEGER NOT NULL,
      read_at TEXT NOT NULL,
      fingerprint TEXT NOT NULL,
      lists TEXT NOT NULL
    )`);
  const readAt = new Date().toISOString();
  const fresh = withoutPhotoUrls(live);
  for (let attempt = 0;attempt < MAX_COMMIT_ATTEMPTS; attempt += 1) {
    const row = await readRow(db, selection);
    if (row !== null && row.startedMs > startedMs)
      return row.lists;
    const merged = mergeSavedProductListsCache(row?.lists, fresh);
    const fingerprint = await fingerprintOf(merged);
    const body = JSON.stringify(merged);
    const committed = row === null ? await db.all(sql`INSERT INTO hatch_saved_products (selection, revision, started_ms, read_at, fingerprint, lists)
              VALUES (${selection.key}, 1, ${startedMs}, ${readAt}, ${fingerprint}, ${body})
              ON CONFLICT(selection) DO NOTHING RETURNING revision`) : await db.all(sql`UPDATE hatch_saved_products
              SET revision = revision + 1, started_ms = ${startedMs}, read_at = ${readAt},
                fingerprint = ${fingerprint}, lists = ${body}
              WHERE selection = ${selection.key} AND revision = ${row.revision} RETURNING revision`);
    if (committed.length === 0)
      continue;
    if (row?.fingerprint !== fingerprint)
      ctx.invalidateQueries();
    return merged;
  }
  throw new Error("the saved products cache kept changing during this read; try again");
}
async function cacheTableExists(db) {
  const rows = await db.all(sql`SELECT name FROM sqlite_master WHERE type = 'table' AND name = ${CACHE_TABLE}`);
  return rows.length > 0;
}
var STORED_ITEM = object({
  product: PRODUCT_SCHEMA,
  image: _null3(),
  imageKey: string2().regex(IMAGE_KEY).nullable(),
  imageVersion: string2().min(1).nullable(),
  savedAt: string2().nullable(),
  price: _enum(["current", "saved", "refreshing", "cached"])
});
var STORED_LISTS = object({
  lists: array(object({ list: string2(), missing: boolean2(), items: array(STORED_ITEM) }))
});
var STORED_ROW = object({
  revision: number2().int(),
  started_ms: number2().int(),
  read_at: string2(),
  fingerprint: string2(),
  lists: string2()
});
async function readRow(db, selection) {
  const rows = await db.all(sql`SELECT revision, started_ms, read_at, fingerprint, lists FROM hatch_saved_products
      WHERE selection = ${selection.key}`);
  if (rows.length === 0)
    return null;
  const row = STORED_ROW.safeParse(rows[0]);
  let lists;
  try {
    lists = row.success ? JSON.parse(row.data.lists) : undefined;
  } catch {
    lists = undefined;
  }
  const parsed = STORED_LISTS.safeParse(lists);
  if (!row.success || !parsed.success) {
    throw new Error("the saved products cache in this Space's database is unreadable");
  }
  return {
    revision: row.data.revision,
    startedMs: row.data.started_ms,
    readAt: row.data.read_at,
    fingerprint: row.data.fingerprint,
    lists: parsed.data
  };
}
function withoutPhotoUrls(lists) {
  return {
    lists: lists.lists.map((list) => ({
      ...list,
      items: list.items.map((item) => ({ ...item, image: null }))
    }))
  };
}
async function fingerprintOf(lists) {
  const shown = lists.lists.map((list) => ({
    list: list.list,
    missing: list.missing,
    items: list.items.map((item) => {
      const { image_url: _expiring, ...product } = item.product;
      return {
        product,
        imageKey: item.imageKey,
        imageVersion: item.imageVersion,
        savedAt: item.savedAt,
        price: item.price === "current" || item.price === "cached" ? "checked" : "saved"
      };
    })
  }));
  const bytes = new TextEncoder().encode(canonicalJson(shown));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
function canonicalJson(value) {
  if (Array.isArray(value))
    return `[${value.map(canonicalJson).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value).filter(([, field]) => field !== undefined).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
    return `{${entries.map(([key, field]) => `${JSON.stringify(key)}:${canonicalJson(field)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}
async function publicLists(ctx, lists, { live, messages }) {
  const photos = new Map;
  const photo = (item) => {
    const { imageKey: key, imageVersion: version } = item;
    if (key === null || version === null)
      return Promise.resolve(null);
    const cacheKey = `${key}
${version}`;
    let url = photos.get(cacheKey);
    if (url === undefined) {
      url = live ? versionedUrl(ctx, key, version) : storedPhotoUrl(ctx, key);
      photos.set(cacheKey, url);
    }
    return url;
  };
  return Promise.all(lists.lists.map(async (list) => ({
    list: list.list,
    missing: list.missing,
    items: await Promise.all(list.items.map(async (item) => ({
      product: item.product,
      image: await photo(item),
      priceLabel: priceLabel(item, live, messages)
    })))
  })));
}
async function storedPhotoUrl(ctx, key) {
  const stored = await ctx.blobs.head(key);
  if (stored === null || stored.key !== key || !IMAGE_CONTENT_TYPES.has(stored.contentType) || stored.size <= 0 || stored.etag.length === 0) {
    return null;
  }
  return versionedUrl(ctx, key, stored.etag);
}
async function versionedUrl(ctx, key, version) {
  const url = await ctx.blobs.getUrl(key);
  const hash = url.indexOf("#");
  const [base, fragment] = hash === -1 ? [url, ""] : [url.slice(0, hash), url.slice(hash)];
  return `${base}${base.includes("?") ? "&" : "?"}v=${encodeURIComponent(version)}${fragment}`;
}
function priceLabel(item, live, messages) {
  const { price, sale_price: sale } = item.product;
  if (!price && !sale)
    return null;
  switch (item.price) {
    case "current":
      return live ? messages.currentPrice : messages.lastCheckedPrice;
    case "cached":
      return messages.lastCheckedPrice;
    case "saved":
    case "refreshing":
      return messages.savedPrice;
  }
}

// ../../../../../ts-spaces/katalog-orderan/node_modules/@hatch/space-sdk/dist/index.js
var defineAction = createDefineAction();
var savedProductsAction = savedProductsActionFor();

// ../node_modules/drizzle-orm/entity.js
var entityKind2 = Symbol.for("drizzle:entityKind");
var hasOwnEntityKind2 = Symbol.for("drizzle:hasOwnEntityKind");
function is2(value, type) {
  if (!value || typeof value !== "object") {
    return false;
  }
  if (value instanceof type) {
    return true;
  }
  if (!Object.prototype.hasOwnProperty.call(type, entityKind2)) {
    throw new Error(`Class "${type.name ?? "<unknown>"}" doesn't look like a Drizzle entity. If this is incorrect and the class is provided by Drizzle, please report this as a bug.`);
  }
  let cls = Object.getPrototypeOf(value).constructor;
  if (cls) {
    while (cls) {
      if (entityKind2 in cls && cls[entityKind2] === type[entityKind2]) {
        return true;
      }
      cls = Object.getPrototypeOf(cls);
    }
  }
  return false;
}

// ../node_modules/drizzle-orm/column.js
class Column2 {
  constructor(table, config) {
    this.table = table;
    this.config = config;
    this.name = config.name;
    this.keyAsName = config.keyAsName;
    this.notNull = config.notNull;
    this.default = config.default;
    this.defaultFn = config.defaultFn;
    this.onUpdateFn = config.onUpdateFn;
    this.hasDefault = config.hasDefault;
    this.primary = config.primaryKey;
    this.isUnique = config.isUnique;
    this.uniqueName = config.uniqueName;
    this.uniqueType = config.uniqueType;
    this.dataType = config.dataType;
    this.columnType = config.columnType;
    this.generated = config.generated;
    this.generatedIdentity = config.generatedIdentity;
  }
  static [entityKind2] = "Column";
  name;
  keyAsName;
  primary;
  notNull;
  default;
  defaultFn;
  onUpdateFn;
  hasDefault;
  isUnique;
  uniqueName;
  uniqueType;
  dataType;
  columnType;
  enumValues = undefined;
  generated = undefined;
  generatedIdentity = undefined;
  config;
  mapFromDriverValue(value) {
    return value;
  }
  mapToDriverValue(value) {
    return value;
  }
  shouldDisableInsert() {
    return this.config.generated !== undefined && this.config.generated.type !== "byDefault";
  }
}

// ../node_modules/drizzle-orm/column-builder.js
class ColumnBuilder {
  static [entityKind2] = "ColumnBuilder";
  config;
  constructor(name, dataType, columnType) {
    this.config = {
      name,
      keyAsName: name === "",
      notNull: false,
      default: undefined,
      hasDefault: false,
      primaryKey: false,
      isUnique: false,
      uniqueName: undefined,
      uniqueType: undefined,
      dataType,
      columnType,
      generated: undefined
    };
  }
  $type() {
    return this;
  }
  notNull() {
    this.config.notNull = true;
    return this;
  }
  default(value) {
    this.config.default = value;
    this.config.hasDefault = true;
    return this;
  }
  $defaultFn(fn) {
    this.config.defaultFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  $default = this.$defaultFn;
  $onUpdateFn(fn) {
    this.config.onUpdateFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  $onUpdate = this.$onUpdateFn;
  primaryKey() {
    this.config.primaryKey = true;
    this.config.notNull = true;
    return this;
  }
  setName(name) {
    if (this.config.name !== "")
      return;
    this.config.name = name;
  }
}

// ../node_modules/drizzle-orm/table.utils.js
var TableName2 = Symbol.for("drizzle:Name");

// ../node_modules/drizzle-orm/tracing-utils.js
function iife2(fn, ...args) {
  return fn(...args);
}

// ../node_modules/drizzle-orm/pg-core/columns/enum.js
var isPgEnumSym2 = Symbol.for("drizzle:isPgEnum");
function isPgEnum2(obj) {
  return !!obj && typeof obj === "function" && isPgEnumSym2 in obj && obj[isPgEnumSym2] === true;
}

// ../node_modules/drizzle-orm/subquery.js
class Subquery2 {
  static [entityKind2] = "Subquery";
  constructor(sql, fields, alias, isWith = false, usedTables = []) {
    this._ = {
      brand: "Subquery",
      sql,
      selectedFields: fields,
      alias,
      isWith,
      usedTables
    };
  }
}

// ../node_modules/drizzle-orm/version.js
var version3 = "0.45.2";

// ../node_modules/drizzle-orm/tracing.js
var otel2;
var rawTracer2;
var tracer2 = {
  startActiveSpan(name, fn) {
    if (!otel2) {
      return fn();
    }
    if (!rawTracer2) {
      rawTracer2 = otel2.trace.getTracer("drizzle-orm", version3);
    }
    return iife2((otel2, rawTracer2) => rawTracer2.startActiveSpan(name, (span) => {
      try {
        return fn(span);
      } catch (e) {
        span.setStatus({
          code: otel2.SpanStatusCode.ERROR,
          message: e instanceof Error ? e.message : "Unknown error"
        });
        throw e;
      } finally {
        span.end();
      }
    }), otel2, rawTracer2);
  }
};

// ../node_modules/drizzle-orm/view-common.js
var ViewBaseConfig2 = Symbol.for("drizzle:ViewBaseConfig");

// ../node_modules/drizzle-orm/table.js
var Schema2 = Symbol.for("drizzle:Schema");
var Columns2 = Symbol.for("drizzle:Columns");
var ExtraConfigColumns2 = Symbol.for("drizzle:ExtraConfigColumns");
var OriginalName2 = Symbol.for("drizzle:OriginalName");
var BaseName2 = Symbol.for("drizzle:BaseName");
var IsAlias2 = Symbol.for("drizzle:IsAlias");
var ExtraConfigBuilder2 = Symbol.for("drizzle:ExtraConfigBuilder");
var IsDrizzleTable2 = Symbol.for("drizzle:IsDrizzleTable");

class Table2 {
  static [entityKind2] = "Table";
  static Symbol = {
    Name: TableName2,
    Schema: Schema2,
    OriginalName: OriginalName2,
    Columns: Columns2,
    ExtraConfigColumns: ExtraConfigColumns2,
    BaseName: BaseName2,
    IsAlias: IsAlias2,
    ExtraConfigBuilder: ExtraConfigBuilder2
  };
  [TableName2];
  [OriginalName2];
  [Schema2];
  [Columns2];
  [ExtraConfigColumns2];
  [BaseName2];
  [IsAlias2] = false;
  [IsDrizzleTable2] = true;
  [ExtraConfigBuilder2] = undefined;
  constructor(name, schema, baseName) {
    this[TableName2] = this[OriginalName2] = name;
    this[Schema2] = schema;
    this[BaseName2] = baseName;
  }
}

// ../node_modules/drizzle-orm/sql/sql.js
function isSQLWrapper2(value) {
  return value !== null && value !== undefined && typeof value.getSQL === "function";
}
function mergeQueries2(queries) {
  const result = { sql: "", params: [] };
  for (const query of queries) {
    result.sql += query.sql;
    result.params.push(...query.params);
    if (query.typings?.length) {
      if (!result.typings) {
        result.typings = [];
      }
      result.typings.push(...query.typings);
    }
  }
  return result;
}

class StringChunk2 {
  static [entityKind2] = "StringChunk";
  value;
  constructor(value) {
    this.value = Array.isArray(value) ? value : [value];
  }
  getSQL() {
    return new SQL2([this]);
  }
}

class SQL2 {
  constructor(queryChunks) {
    this.queryChunks = queryChunks;
    for (const chunk of queryChunks) {
      if (is2(chunk, Table2)) {
        const schemaName = chunk[Table2.Symbol.Schema];
        this.usedTables.push(schemaName === undefined ? chunk[Table2.Symbol.Name] : schemaName + "." + chunk[Table2.Symbol.Name]);
      }
    }
  }
  static [entityKind2] = "SQL";
  decoder = noopDecoder2;
  shouldInlineParams = false;
  usedTables = [];
  append(query) {
    this.queryChunks.push(...query.queryChunks);
    return this;
  }
  toQuery(config) {
    return tracer2.startActiveSpan("drizzle.buildSQL", (span) => {
      const query = this.buildQueryFromSourceParams(this.queryChunks, config);
      span?.setAttributes({
        "drizzle.query.text": query.sql,
        "drizzle.query.params": JSON.stringify(query.params)
      });
      return query;
    });
  }
  buildQueryFromSourceParams(chunks, _config) {
    const config = Object.assign({}, _config, {
      inlineParams: _config.inlineParams || this.shouldInlineParams,
      paramStartIndex: _config.paramStartIndex || { value: 0 }
    });
    const {
      casing,
      escapeName,
      escapeParam,
      prepareTyping,
      inlineParams,
      paramStartIndex
    } = config;
    return mergeQueries2(chunks.map((chunk) => {
      if (is2(chunk, StringChunk2)) {
        return { sql: chunk.value.join(""), params: [] };
      }
      if (is2(chunk, Name2)) {
        return { sql: escapeName(chunk.value), params: [] };
      }
      if (chunk === undefined) {
        return { sql: "", params: [] };
      }
      if (Array.isArray(chunk)) {
        const result = [new StringChunk2("(")];
        for (const [i, p] of chunk.entries()) {
          result.push(p);
          if (i < chunk.length - 1) {
            result.push(new StringChunk2(", "));
          }
        }
        result.push(new StringChunk2(")"));
        return this.buildQueryFromSourceParams(result, config);
      }
      if (is2(chunk, SQL2)) {
        return this.buildQueryFromSourceParams(chunk.queryChunks, {
          ...config,
          inlineParams: inlineParams || chunk.shouldInlineParams
        });
      }
      if (is2(chunk, Table2)) {
        const schemaName = chunk[Table2.Symbol.Schema];
        const tableName = chunk[Table2.Symbol.Name];
        return {
          sql: schemaName === undefined || chunk[IsAlias2] ? escapeName(tableName) : escapeName(schemaName) + "." + escapeName(tableName),
          params: []
        };
      }
      if (is2(chunk, Column2)) {
        const columnName = casing.getColumnCasing(chunk);
        if (_config.invokeSource === "indexes") {
          return { sql: escapeName(columnName), params: [] };
        }
        const schemaName = chunk.table[Table2.Symbol.Schema];
        return {
          sql: chunk.table[IsAlias2] || schemaName === undefined ? escapeName(chunk.table[Table2.Symbol.Name]) + "." + escapeName(columnName) : escapeName(schemaName) + "." + escapeName(chunk.table[Table2.Symbol.Name]) + "." + escapeName(columnName),
          params: []
        };
      }
      if (is2(chunk, View2)) {
        const schemaName = chunk[ViewBaseConfig2].schema;
        const viewName = chunk[ViewBaseConfig2].name;
        return {
          sql: schemaName === undefined || chunk[ViewBaseConfig2].isAlias ? escapeName(viewName) : escapeName(schemaName) + "." + escapeName(viewName),
          params: []
        };
      }
      if (is2(chunk, Param2)) {
        if (is2(chunk.value, Placeholder2)) {
          return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
        }
        const mappedValue = chunk.value === null ? null : chunk.encoder.mapToDriverValue(chunk.value);
        if (is2(mappedValue, SQL2)) {
          return this.buildQueryFromSourceParams([mappedValue], config);
        }
        if (inlineParams) {
          return { sql: this.mapInlineParam(mappedValue, config), params: [] };
        }
        let typings = ["none"];
        if (prepareTyping) {
          typings = [prepareTyping(chunk.encoder)];
        }
        return { sql: escapeParam(paramStartIndex.value++, mappedValue), params: [mappedValue], typings };
      }
      if (is2(chunk, Placeholder2)) {
        return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
      }
      if (is2(chunk, SQL2.Aliased) && chunk.fieldAlias !== undefined) {
        return { sql: escapeName(chunk.fieldAlias), params: [] };
      }
      if (is2(chunk, Subquery2)) {
        if (chunk._.isWith) {
          return { sql: escapeName(chunk._.alias), params: [] };
        }
        return this.buildQueryFromSourceParams([
          new StringChunk2("("),
          chunk._.sql,
          new StringChunk2(") "),
          new Name2(chunk._.alias)
        ], config);
      }
      if (isPgEnum2(chunk)) {
        if (chunk.schema) {
          return { sql: escapeName(chunk.schema) + "." + escapeName(chunk.enumName), params: [] };
        }
        return { sql: escapeName(chunk.enumName), params: [] };
      }
      if (isSQLWrapper2(chunk)) {
        if (chunk.shouldOmitSQLParens?.()) {
          return this.buildQueryFromSourceParams([chunk.getSQL()], config);
        }
        return this.buildQueryFromSourceParams([
          new StringChunk2("("),
          chunk.getSQL(),
          new StringChunk2(")")
        ], config);
      }
      if (inlineParams) {
        return { sql: this.mapInlineParam(chunk, config), params: [] };
      }
      return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
    }));
  }
  mapInlineParam(chunk, { escapeString }) {
    if (chunk === null) {
      return "null";
    }
    if (typeof chunk === "number" || typeof chunk === "boolean") {
      return chunk.toString();
    }
    if (typeof chunk === "string") {
      return escapeString(chunk);
    }
    if (typeof chunk === "object") {
      const mappedValueAsString = chunk.toString();
      if (mappedValueAsString === "[object Object]") {
        return escapeString(JSON.stringify(chunk));
      }
      return escapeString(mappedValueAsString);
    }
    throw new Error("Unexpected param value: " + chunk);
  }
  getSQL() {
    return this;
  }
  as(alias) {
    if (alias === undefined) {
      return this;
    }
    return new SQL2.Aliased(this, alias);
  }
  mapWith(decoder) {
    this.decoder = typeof decoder === "function" ? { mapFromDriverValue: decoder } : decoder;
    return this;
  }
  inlineParams() {
    this.shouldInlineParams = true;
    return this;
  }
  if(condition) {
    return condition ? this : undefined;
  }
}

class Name2 {
  constructor(value) {
    this.value = value;
  }
  static [entityKind2] = "Name";
  brand;
  getSQL() {
    return new SQL2([this]);
  }
}
function isDriverValueEncoder(value) {
  return typeof value === "object" && value !== null && "mapToDriverValue" in value && typeof value.mapToDriverValue === "function";
}
var noopDecoder2 = {
  mapFromDriverValue: (value) => value
};
var noopEncoder2 = {
  mapToDriverValue: (value) => value
};
var noopMapper2 = {
  ...noopDecoder2,
  ...noopEncoder2
};

class Param2 {
  constructor(value, encoder = noopEncoder2) {
    this.value = value;
    this.encoder = encoder;
  }
  static [entityKind2] = "Param";
  brand;
  getSQL() {
    return new SQL2([this]);
  }
}
function sql2(strings, ...params) {
  const queryChunks = [];
  if (params.length > 0 || strings.length > 0 && strings[0] !== "") {
    queryChunks.push(new StringChunk2(strings[0]));
  }
  for (const [paramIndex, param2] of params.entries()) {
    queryChunks.push(param2, new StringChunk2(strings[paramIndex + 1]));
  }
  return new SQL2(queryChunks);
}
((sql2) => {
  function empty() {
    return new SQL2([]);
  }
  sql2.empty = empty;
  function fromList(list) {
    return new SQL2(list);
  }
  sql2.fromList = fromList;
  function raw(str) {
    return new SQL2([new StringChunk2(str)]);
  }
  sql2.raw = raw;
  function join(chunks, separator) {
    const result = [];
    for (const [i, chunk] of chunks.entries()) {
      if (i > 0 && separator !== undefined) {
        result.push(separator);
      }
      result.push(chunk);
    }
    return new SQL2(result);
  }
  sql2.join = join;
  function identifier(value) {
    return new Name2(value);
  }
  sql2.identifier = identifier;
  function placeholder2(name2) {
    return new Placeholder2(name2);
  }
  sql2.placeholder = placeholder2;
  function param2(value, encoder) {
    return new Param2(value, encoder);
  }
  sql2.param = param2;
})(sql2 || (sql2 = {}));
((SQL2) => {

  class Aliased {
    constructor(sql2, fieldAlias) {
      this.sql = sql2;
      this.fieldAlias = fieldAlias;
    }
    static [entityKind2] = "SQL.Aliased";
    isSelectionField = false;
    getSQL() {
      return this.sql;
    }
    clone() {
      return new Aliased(this.sql, this.fieldAlias);
    }
  }
  SQL2.Aliased = Aliased;
})(SQL2 || (SQL2 = {}));

class Placeholder2 {
  constructor(name2) {
    this.name = name2;
  }
  static [entityKind2] = "Placeholder";
  getSQL() {
    return new SQL2([this]);
  }
}
var IsDrizzleView2 = Symbol.for("drizzle:IsDrizzleView");

class View2 {
  static [entityKind2] = "View";
  [ViewBaseConfig2];
  [IsDrizzleView2] = true;
  constructor({ name: name2, schema, selectedFields, query }) {
    this[ViewBaseConfig2] = {
      name: name2,
      originalName: name2,
      schema,
      selectedFields,
      query,
      isExisting: !query,
      isAlias: false
    };
  }
  getSQL() {
    return new SQL2([this]);
  }
}
Column2.prototype.getSQL = function() {
  return new SQL2([this]);
};
Table2.prototype.getSQL = function() {
  return new SQL2([this]);
};
Subquery2.prototype.getSQL = function() {
  return new SQL2([this]);
};

// ../node_modules/drizzle-orm/utils.js
function getColumnNameAndConfig(a, b) {
  return {
    name: typeof a === "string" && a.length > 0 ? a : "",
    config: typeof a === "object" ? a : b
  };
}
var textDecoder = typeof TextDecoder === "undefined" ? null : new TextDecoder;

// ../node_modules/drizzle-orm/sql/expressions/conditions.js
function bindIfParam(value, column) {
  if (isDriverValueEncoder(column) && !isSQLWrapper2(value) && !is2(value, Param2) && !is2(value, Placeholder2) && !is2(value, Column2) && !is2(value, Table2) && !is2(value, View2)) {
    return new Param2(value, column);
  }
  return value;
}
var eq = (left, right) => {
  return sql2`${left} = ${bindIfParam(right, left)}`;
};
function and(...unfilteredConditions) {
  const conditions = unfilteredConditions.filter((c) => c !== undefined);
  if (conditions.length === 0) {
    return;
  }
  if (conditions.length === 1) {
    return new SQL2(conditions);
  }
  return new SQL2([
    new StringChunk2("("),
    sql2.join(conditions, new StringChunk2(" and ")),
    new StringChunk2(")")
  ]);
}
function inArray(column, values) {
  if (Array.isArray(values)) {
    if (values.length === 0) {
      return sql2`false`;
    }
    return sql2`${column} in ${values.map((v) => bindIfParam(v, column))}`;
  }
  return sql2`${column} in ${bindIfParam(values, column)}`;
}

// ../node_modules/drizzle-orm/sql/expressions/select.js
function asc(column) {
  return sql2`${column} asc`;
}
function desc(column) {
  return sql2`${column} desc`;
}

// ../node_modules/drizzle-orm/sqlite-core/foreign-keys.js
class ForeignKeyBuilder {
  static [entityKind2] = "SQLiteForeignKeyBuilder";
  reference;
  _onUpdate;
  _onDelete;
  constructor(config, actions) {
    this.reference = () => {
      const { name, columns, foreignColumns } = config();
      return { name, columns, foreignTable: foreignColumns[0].table, foreignColumns };
    };
    if (actions) {
      this._onUpdate = actions.onUpdate;
      this._onDelete = actions.onDelete;
    }
  }
  onUpdate(action) {
    this._onUpdate = action;
    return this;
  }
  onDelete(action) {
    this._onDelete = action;
    return this;
  }
  build(table) {
    return new ForeignKey(table, this);
  }
}

class ForeignKey {
  constructor(table, builder) {
    this.table = table;
    this.reference = builder.reference;
    this.onUpdate = builder._onUpdate;
    this.onDelete = builder._onDelete;
  }
  static [entityKind2] = "SQLiteForeignKey";
  reference;
  onUpdate;
  onDelete;
  getName() {
    const { name, columns, foreignColumns } = this.reference();
    const columnNames = columns.map((column) => column.name);
    const foreignColumnNames = foreignColumns.map((column) => column.name);
    const chunks = [
      this.table[TableName2],
      ...columnNames,
      foreignColumns[0].table[TableName2],
      ...foreignColumnNames
    ];
    return name ?? `${chunks.join("_")}_fk`;
  }
}

// ../node_modules/drizzle-orm/sqlite-core/unique-constraint.js
function uniqueKeyName(table, columns) {
  return `${table[TableName2]}_${columns.join("_")}_unique`;
}

// ../node_modules/drizzle-orm/sqlite-core/columns/common.js
class SQLiteColumnBuilder extends ColumnBuilder {
  static [entityKind2] = "SQLiteColumnBuilder";
  foreignKeyConfigs = [];
  references(ref, actions = {}) {
    this.foreignKeyConfigs.push({ ref, actions });
    return this;
  }
  unique(name) {
    this.config.isUnique = true;
    this.config.uniqueName = name;
    return this;
  }
  generatedAlwaysAs(as, config) {
    this.config.generated = {
      as,
      type: "always",
      mode: config?.mode ?? "virtual"
    };
    return this;
  }
  buildForeignKeys(column, table) {
    return this.foreignKeyConfigs.map(({ ref, actions }) => {
      return ((ref2, actions2) => {
        const builder = new ForeignKeyBuilder(() => {
          const foreignColumn = ref2();
          return { columns: [column], foreignColumns: [foreignColumn] };
        });
        if (actions2.onUpdate) {
          builder.onUpdate(actions2.onUpdate);
        }
        if (actions2.onDelete) {
          builder.onDelete(actions2.onDelete);
        }
        return builder.build(table);
      })(ref, actions);
    });
  }
}

class SQLiteColumn extends Column2 {
  constructor(table, config) {
    if (!config.uniqueName) {
      config.uniqueName = uniqueKeyName(table, [config.name]);
    }
    super(table, config);
    this.table = table;
  }
  static [entityKind2] = "SQLiteColumn";
}

// ../node_modules/drizzle-orm/sqlite-core/columns/blob.js
class SQLiteBigIntBuilder extends SQLiteColumnBuilder {
  static [entityKind2] = "SQLiteBigIntBuilder";
  constructor(name) {
    super(name, "bigint", "SQLiteBigInt");
  }
  build(table) {
    return new SQLiteBigInt(table, this.config);
  }
}

class SQLiteBigInt extends SQLiteColumn {
  static [entityKind2] = "SQLiteBigInt";
  getSQLType() {
    return "blob";
  }
  mapFromDriverValue(value) {
    if (typeof Buffer !== "undefined" && Buffer.from) {
      const buf = Buffer.isBuffer(value) ? value : value instanceof ArrayBuffer ? Buffer.from(value) : value.buffer ? Buffer.from(value.buffer, value.byteOffset, value.byteLength) : Buffer.from(value);
      return BigInt(buf.toString("utf8"));
    }
    return BigInt(textDecoder.decode(value));
  }
  mapToDriverValue(value) {
    return Buffer.from(value.toString());
  }
}

class SQLiteBlobJsonBuilder extends SQLiteColumnBuilder {
  static [entityKind2] = "SQLiteBlobJsonBuilder";
  constructor(name) {
    super(name, "json", "SQLiteBlobJson");
  }
  build(table) {
    return new SQLiteBlobJson(table, this.config);
  }
}

class SQLiteBlobJson extends SQLiteColumn {
  static [entityKind2] = "SQLiteBlobJson";
  getSQLType() {
    return "blob";
  }
  mapFromDriverValue(value) {
    if (typeof Buffer !== "undefined" && Buffer.from) {
      const buf = Buffer.isBuffer(value) ? value : value instanceof ArrayBuffer ? Buffer.from(value) : value.buffer ? Buffer.from(value.buffer, value.byteOffset, value.byteLength) : Buffer.from(value);
      return JSON.parse(buf.toString("utf8"));
    }
    return JSON.parse(textDecoder.decode(value));
  }
  mapToDriverValue(value) {
    return Buffer.from(JSON.stringify(value));
  }
}

class SQLiteBlobBufferBuilder extends SQLiteColumnBuilder {
  static [entityKind2] = "SQLiteBlobBufferBuilder";
  constructor(name) {
    super(name, "buffer", "SQLiteBlobBuffer");
  }
  build(table) {
    return new SQLiteBlobBuffer(table, this.config);
  }
}

class SQLiteBlobBuffer extends SQLiteColumn {
  static [entityKind2] = "SQLiteBlobBuffer";
  mapFromDriverValue(value) {
    if (Buffer.isBuffer(value)) {
      return value;
    }
    return Buffer.from(value);
  }
  getSQLType() {
    return "blob";
  }
}
function blob(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config?.mode === "json") {
    return new SQLiteBlobJsonBuilder(name);
  }
  if (config?.mode === "bigint") {
    return new SQLiteBigIntBuilder(name);
  }
  return new SQLiteBlobBufferBuilder(name);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/custom.js
class SQLiteCustomColumnBuilder extends SQLiteColumnBuilder {
  static [entityKind2] = "SQLiteCustomColumnBuilder";
  constructor(name, fieldConfig, customTypeParams) {
    super(name, "custom", "SQLiteCustomColumn");
    this.config.fieldConfig = fieldConfig;
    this.config.customTypeParams = customTypeParams;
  }
  build(table) {
    return new SQLiteCustomColumn(table, this.config);
  }
}

class SQLiteCustomColumn extends SQLiteColumn {
  static [entityKind2] = "SQLiteCustomColumn";
  sqlName;
  mapTo;
  mapFrom;
  constructor(table, config) {
    super(table, config);
    this.sqlName = config.customTypeParams.dataType(config.fieldConfig);
    this.mapTo = config.customTypeParams.toDriver;
    this.mapFrom = config.customTypeParams.fromDriver;
  }
  getSQLType() {
    return this.sqlName;
  }
  mapFromDriverValue(value) {
    return typeof this.mapFrom === "function" ? this.mapFrom(value) : value;
  }
  mapToDriverValue(value) {
    return typeof this.mapTo === "function" ? this.mapTo(value) : value;
  }
}
function customType(customTypeParams) {
  return (a, b) => {
    const { name, config } = getColumnNameAndConfig(a, b);
    return new SQLiteCustomColumnBuilder(name, config, customTypeParams);
  };
}

// ../node_modules/drizzle-orm/sqlite-core/columns/integer.js
class SQLiteBaseIntegerBuilder extends SQLiteColumnBuilder {
  static [entityKind2] = "SQLiteBaseIntegerBuilder";
  constructor(name, dataType, columnType) {
    super(name, dataType, columnType);
    this.config.autoIncrement = false;
  }
  primaryKey(config) {
    if (config?.autoIncrement) {
      this.config.autoIncrement = true;
    }
    this.config.hasDefault = true;
    return super.primaryKey();
  }
}

class SQLiteBaseInteger extends SQLiteColumn {
  static [entityKind2] = "SQLiteBaseInteger";
  autoIncrement = this.config.autoIncrement;
  getSQLType() {
    return "integer";
  }
}

class SQLiteIntegerBuilder extends SQLiteBaseIntegerBuilder {
  static [entityKind2] = "SQLiteIntegerBuilder";
  constructor(name) {
    super(name, "number", "SQLiteInteger");
  }
  build(table) {
    return new SQLiteInteger(table, this.config);
  }
}

class SQLiteInteger extends SQLiteBaseInteger {
  static [entityKind2] = "SQLiteInteger";
}

class SQLiteTimestampBuilder extends SQLiteBaseIntegerBuilder {
  static [entityKind2] = "SQLiteTimestampBuilder";
  constructor(name, mode) {
    super(name, "date", "SQLiteTimestamp");
    this.config.mode = mode;
  }
  defaultNow() {
    return this.default(sql2`(cast((julianday('now') - 2440587.5)*86400000 as integer))`);
  }
  build(table) {
    return new SQLiteTimestamp(table, this.config);
  }
}

class SQLiteTimestamp extends SQLiteBaseInteger {
  static [entityKind2] = "SQLiteTimestamp";
  mode = this.config.mode;
  mapFromDriverValue(value) {
    if (this.config.mode === "timestamp") {
      return new Date(value * 1000);
    }
    return new Date(value);
  }
  mapToDriverValue(value) {
    const unix = value.getTime();
    if (this.config.mode === "timestamp") {
      return Math.floor(unix / 1000);
    }
    return unix;
  }
}

class SQLiteBooleanBuilder extends SQLiteBaseIntegerBuilder {
  static [entityKind2] = "SQLiteBooleanBuilder";
  constructor(name, mode) {
    super(name, "boolean", "SQLiteBoolean");
    this.config.mode = mode;
  }
  build(table) {
    return new SQLiteBoolean(table, this.config);
  }
}

class SQLiteBoolean extends SQLiteBaseInteger {
  static [entityKind2] = "SQLiteBoolean";
  mode = this.config.mode;
  mapFromDriverValue(value) {
    return Number(value) === 1;
  }
  mapToDriverValue(value) {
    return value ? 1 : 0;
  }
}
function integer2(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config?.mode === "timestamp" || config?.mode === "timestamp_ms") {
    return new SQLiteTimestampBuilder(name, config.mode);
  }
  if (config?.mode === "boolean") {
    return new SQLiteBooleanBuilder(name, config.mode);
  }
  return new SQLiteIntegerBuilder(name);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/numeric.js
class SQLiteNumericBuilder extends SQLiteColumnBuilder {
  static [entityKind2] = "SQLiteNumericBuilder";
  constructor(name) {
    super(name, "string", "SQLiteNumeric");
  }
  build(table) {
    return new SQLiteNumeric(table, this.config);
  }
}

class SQLiteNumeric extends SQLiteColumn {
  static [entityKind2] = "SQLiteNumeric";
  mapFromDriverValue(value) {
    if (typeof value === "string")
      return value;
    return String(value);
  }
  getSQLType() {
    return "numeric";
  }
}

class SQLiteNumericNumberBuilder extends SQLiteColumnBuilder {
  static [entityKind2] = "SQLiteNumericNumberBuilder";
  constructor(name) {
    super(name, "number", "SQLiteNumericNumber");
  }
  build(table) {
    return new SQLiteNumericNumber(table, this.config);
  }
}

class SQLiteNumericNumber extends SQLiteColumn {
  static [entityKind2] = "SQLiteNumericNumber";
  mapFromDriverValue(value) {
    if (typeof value === "number")
      return value;
    return Number(value);
  }
  mapToDriverValue = String;
  getSQLType() {
    return "numeric";
  }
}

class SQLiteNumericBigIntBuilder extends SQLiteColumnBuilder {
  static [entityKind2] = "SQLiteNumericBigIntBuilder";
  constructor(name) {
    super(name, "bigint", "SQLiteNumericBigInt");
  }
  build(table) {
    return new SQLiteNumericBigInt(table, this.config);
  }
}

class SQLiteNumericBigInt extends SQLiteColumn {
  static [entityKind2] = "SQLiteNumericBigInt";
  mapFromDriverValue = BigInt;
  mapToDriverValue = String;
  getSQLType() {
    return "numeric";
  }
}
function numeric(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  const mode = config?.mode;
  return mode === "number" ? new SQLiteNumericNumberBuilder(name) : mode === "bigint" ? new SQLiteNumericBigIntBuilder(name) : new SQLiteNumericBuilder(name);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/real.js
class SQLiteRealBuilder extends SQLiteColumnBuilder {
  static [entityKind2] = "SQLiteRealBuilder";
  constructor(name) {
    super(name, "number", "SQLiteReal");
  }
  build(table) {
    return new SQLiteReal(table, this.config);
  }
}

class SQLiteReal extends SQLiteColumn {
  static [entityKind2] = "SQLiteReal";
  getSQLType() {
    return "real";
  }
}
function real(name) {
  return new SQLiteRealBuilder(name ?? "");
}

// ../node_modules/drizzle-orm/sqlite-core/columns/text.js
class SQLiteTextBuilder extends SQLiteColumnBuilder {
  static [entityKind2] = "SQLiteTextBuilder";
  constructor(name, config) {
    super(name, "string", "SQLiteText");
    this.config.enumValues = config.enum;
    this.config.length = config.length;
  }
  build(table) {
    return new SQLiteText(table, this.config);
  }
}

class SQLiteText extends SQLiteColumn {
  static [entityKind2] = "SQLiteText";
  enumValues = this.config.enumValues;
  length = this.config.length;
  constructor(table, config) {
    super(table, config);
  }
  getSQLType() {
    return `text${this.config.length ? `(${this.config.length})` : ""}`;
  }
}

class SQLiteTextJsonBuilder extends SQLiteColumnBuilder {
  static [entityKind2] = "SQLiteTextJsonBuilder";
  constructor(name) {
    super(name, "json", "SQLiteTextJson");
  }
  build(table) {
    return new SQLiteTextJson(table, this.config);
  }
}

class SQLiteTextJson extends SQLiteColumn {
  static [entityKind2] = "SQLiteTextJson";
  getSQLType() {
    return "text";
  }
  mapFromDriverValue(value) {
    return JSON.parse(value);
  }
  mapToDriverValue(value) {
    return JSON.stringify(value);
  }
}
function text(a, b = {}) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config.mode === "json") {
    return new SQLiteTextJsonBuilder(name);
  }
  return new SQLiteTextBuilder(name, config);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/all.js
function getSQLiteColumnBuilders() {
  return {
    blob,
    customType,
    integer: integer2,
    numeric,
    real,
    text
  };
}

// ../node_modules/drizzle-orm/sqlite-core/table.js
var InlineForeignKeys = Symbol.for("drizzle:SQLiteInlineForeignKeys");

class SQLiteTable extends Table2 {
  static [entityKind2] = "SQLiteTable";
  static Symbol = Object.assign({}, Table2.Symbol, {
    InlineForeignKeys
  });
  [Table2.Symbol.Columns];
  [InlineForeignKeys] = [];
  [Table2.Symbol.ExtraConfigBuilder] = undefined;
}
function sqliteTableBase(name, columns, extraConfig, schema, baseName = name) {
  const rawTable = new SQLiteTable(name, schema, baseName);
  const parsedColumns = typeof columns === "function" ? columns(getSQLiteColumnBuilders()) : columns;
  const builtColumns = Object.fromEntries(Object.entries(parsedColumns).map(([name2, colBuilderBase]) => {
    const colBuilder = colBuilderBase;
    colBuilder.setName(name2);
    const column = colBuilder.build(rawTable);
    rawTable[InlineForeignKeys].push(...colBuilder.buildForeignKeys(column, rawTable));
    return [name2, column];
  }));
  const table = Object.assign(rawTable, builtColumns);
  table[Table2.Symbol.Columns] = builtColumns;
  table[Table2.Symbol.ExtraConfigColumns] = builtColumns;
  if (extraConfig) {
    table[SQLiteTable.Symbol.ExtraConfigBuilder] = extraConfig;
  }
  return table;
}
var sqliteTable = (name, columns, extraConfig) => {
  return sqliteTableBase(name, columns, extraConfig);
};

// ../node_modules/drizzle-orm/sqlite-core/indexes.js
class IndexBuilderOn {
  constructor(name, unique) {
    this.name = name;
    this.unique = unique;
  }
  static [entityKind2] = "SQLiteIndexBuilderOn";
  on(...columns) {
    return new IndexBuilder(this.name, columns, this.unique);
  }
}

class IndexBuilder {
  static [entityKind2] = "SQLiteIndexBuilder";
  config;
  constructor(name, columns, unique) {
    this.config = {
      name,
      columns,
      unique,
      where: undefined
    };
  }
  where(condition) {
    this.config.where = condition;
    return this;
  }
  build(table) {
    return new Index(this.config, table);
  }
}

class Index {
  static [entityKind2] = "SQLiteIndex";
  config;
  constructor(config, table) {
    this.config = { ...config, table };
  }
}
function uniqueIndex(name) {
  return new IndexBuilderOn(name, true);
}

// src/schema.ts
var brands = sqliteTable("brands", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull().default(""),
  accentColor: text("accent_color").notNull().default("#2B1A12"),
  logoBlobKey: text("logo_blob_key"),
  sortOrder: integer2("sort_order").notNull().default(0),
  isActive: integer2("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var menuItems = sqliteTable("menu_items", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  brandId: integer2("brand_id").notNull().references(() => brands.id),
  name: text("name").notNull(),
  category: text("category").notNull().default("Kopi"),
  description: text("description").notNull().default(""),
  originalPrice: integer2("original_price").notNull(),
  salePrice: integer2("sale_price").notNull(),
  imageBlobKey: text("image_blob_key"),
  isAvailable: integer2("is_available", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer2("sort_order").notNull().default(0),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var outlets = sqliteTable("outlets", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  brandId: integer2("brand_id").notNull().references(() => brands.id),
  name: text("name").notNull(),
  city: text("city").notNull().default(""),
  isActive: integer2("is_active", { mode: "boolean" }).notNull().default(true),
  openTime: text("open_time").notNull().default("07:00"),
  closeTime: text("close_time").notNull().default("22:00"),
  isOpen: integer2("is_open", { mode: "boolean" }).notNull().default(true),
  priceAdjustPercent: integer2("price_adjust_percent").notNull().default(0),
  sortOrder: integer2("sort_order").notNull().default(0),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var itemVariants = sqliteTable("item_variants", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  itemId: integer2("item_id").notNull().references(() => menuItems.id),
  name: text("name").notNull(),
  priceDelta: integer2("price_delta").notNull().default(0),
  sortOrder: integer2("sort_order").notNull().default(0),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var bundles = sqliteTable("bundles", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  brandId: integer2("brand_id").notNull().references(() => brands.id),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  price: integer2("price").notNull(),
  originalPrice: integer2("original_price").notNull().default(0),
  isAvailable: integer2("is_available", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer2("sort_order").notNull().default(0),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var bundleItems = sqliteTable("bundle_items", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  bundleId: integer2("bundle_id").notNull().references(() => bundles.id),
  itemId: integer2("item_id").notNull().references(() => menuItems.id),
  qty: integer2("qty").notNull().default(1)
});
var itemOutletPrices = sqliteTable("item_outlet_prices", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  itemId: integer2("item_id").notNull().references(() => menuItems.id),
  outletId: integer2("outlet_id").notNull().references(() => outlets.id),
  originalPrice: integer2("original_price"),
  salePrice: integer2("sale_price"),
  stock: integer2("stock"),
  isAvailable: integer2("is_available", { mode: "boolean" }).notNull().default(true)
}, (t) => [
  uniqueIndex("item_outlet_prices_item_outlet_unique").on(t.itemId, t.outletId)
]);
var itemCityPrices = sqliteTable("item_city_prices", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  itemId: integer2("item_id").notNull().references(() => menuItems.id),
  city: text("city").notNull(),
  originalPrice: integer2("original_price"),
  salePrice: integer2("sale_price")
}, (t) => [
  uniqueIndex("item_city_prices_item_city_unique").on(t.itemId, t.city)
]);
var customers = sqliteTable("customers", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  phone: text("phone").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var sessions = sqliteTable("sessions", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  token: text("token").notNull().unique(),
  role: text("role", { enum: ["customer", "admin"] }).notNull(),
  customerId: integer2("customer_id").references(() => customers.id),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var paymentMethods = sqliteTable("payment_methods", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  type: text("type", { enum: ["qris", "bank", "ewallet"] }).notNull(),
  accountName: text("account_name").notNull().default(""),
  accountNumber: text("account_number").notNull().default(""),
  instructions: text("instructions").notNull().default(""),
  isActive: integer2("is_active", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer2("sort_order").notNull().default(0)
});
var orders = sqliteTable("orders", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull().unique(),
  customerId: integer2("customer_id").references(() => customers.id),
  customerName: text("customer_name").notNull().default(""),
  customerPhone: text("customer_phone").notNull().default(""),
  outletId: integer2("outlet_id").references(() => outlets.id),
  outletName: text("outlet_name").notNull().default(""),
  pickupTime: text("pickup_time").notNull().default(""),
  paymentProofBlobKey: text("payment_proof_blob_key"),
  paymentMethodId: integer2("payment_method_id").references(() => paymentMethods.id),
  paymentMethodName: text("payment_method_name").notNull().default(""),
  total: integer2("total").notNull(),
  status: text("status", {
    enum: ["pending", "processing", "done", "cancelled"]
  }).notNull().default("pending"),
  note: text("note").notNull().default(""),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var orderItems = sqliteTable("order_items", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  orderId: integer2("order_id").notNull().references(() => orders.id),
  itemId: integer2("item_id").references(() => menuItems.id),
  itemName: text("item_name").notNull(),
  brandName: text("brand_name").notNull().default(""),
  qty: integer2("qty").notNull(),
  unitPrice: integer2("unit_price").notNull(),
  originalPrice: integer2("original_price").notNull().default(0),
  variantName: text("variant_name").notNull().default(""),
  bundleId: integer2("bundle_id").references(() => bundles.id)
});
var settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default("")
});

// src/kkOfficialOutlets.ts
var KK_OFFICIAL_OUTLET_ROWS = [
  ["Apotik Roxy Depok", "Depok", "00:01", "23:19"],
  ["23Paskal Bandung", "Bandung Kota", "10:00", "21:30"],
  ["AEON Mall Deltamas", "Bekasi Kota", "10:00", "21:15"],
  ["AEON Mall Jakarta Garden City", "Jakarta Timur", "10:00", "21:30"],
  ["AEON Mall Sentul Bogor", "Bogor Kota", "10:00", "21:15"],
  ["AH Nasution Metro Lampung", "Metro", "07:30", "01:10"],
  ["AR Hakim Tegal", "Tegal Kota", "07:00", "22:30"],
  ["Adityawarman Surabaya", "Surabaya", "00:01", "23:19"],
  ["Aeon Mall BSD", "Tangerang Kabupaten", "10:00", "21:30"],
  ["Agung Podomoro Golf View Cimanggis", "Depok", "07:00", "23:15"],
  ["Agus Salim Bekasi", "Bekasi Kota", "00:01", "23:19"],
  ["Ahmad Dahlan Yogyakarta", "Yogyakarta", "00:01", "23:19"],
  ["Ahmad Yani Semarang", "Semarang Kota", "00:01", "23:19"],
  ["Ahmad Yani Surabaya (Drive Thru)", "Surabaya", "00:01", "23:19"],
  ["Ahmad Yani Banjarmasin", "Banjarmasin", "00:01", "23:19"],
  ["Airmadidi Minahasa Utara", "Minahasa Utara", "08:00", "21:30"],
  ["Alam Sutera (DT)", "Tangerang Kota", "00:05", "23:15"],
  ["Alfamidi Adi Sucipto Solo", "Surakarta (Solo)", "07:00", "21:19"],
  ["Alfamidi Kebayoran Lama (Bondex)", "Jakarta Selatan", "07:00", "21:30"],
  ["Alfamidi Penggilingan", "Jakarta Timur", "07:00", "22:30"],
  ["Alfamidi Radar Auri", "Depok", "07:00", "20:00"],
  ["Alfamidi Raga Jaya", "Bogor Kota", "07:30", "21:30"],
  ["Alfamidi Stasiun Pondok Ranji", "Tangerang Selatan", "07:00", "21:15"],
  ["Alfamidi Sumur Batu (Container)", "Jakarta Pusat", "07:01", "22:00"],
  ["Alfamidi Super Kaliurang KM 9", "Yogyakarta", "00:01", "23:19"],
  ["Alfamidi Wahid Hasyim Purwokerto (Bondex)", "Banyumas", "08:00", "21:15"],
  ["Ambassador Dr. Satrio", "Jakarta Selatan", "07:00", "21:30"],
  ["Anjasmoro Semarang", "Semarang Kota", "00:01", "23:19"],
  ["Anyer Cilegon", "Serang Kabupaten", "00:01", "23:19"],
  ["Apartement Pakubuwono Terrace", "Jakarta Selatan", "07:00", "21:15"],
  ["Arifin Ahmad Pekanbaru (DT)", "Pekanbaru", "00:01", "23:19"],
  ["Armada Town Square Magelang", "Magelang Kabupaten", "10:00", "20:30"],
  ["Astonia Parkview Gresik", "Gresik", "00:01", "23:19"],
  ["BG Junction", "Surabaya", "10:00", "21:30"],
  ["BP BSD Delatinos", "Tangerang Selatan", "07:00", "21:30"],
  ["BP Ciater Pamulang", "Tangerang Selatan", "07:00", "21:15"],
  ["BP Cikarang", "Bekasi Kabupaten", "07:00", "21:30"],
  ["BP Embong Malang (DT)", "Surabaya", "06:20", "23:00"],
  ["BP Jababeka Hollywood", "Bekasi Kabupaten", "07:00", "21:30"],
  ["BP KHI Boulevard", "Bekasi Kabupaten", "07:00", "23:10"],
  ["BP Karawang Barat", "Karawang", "07:00", "21:30"],
  ["BP Kertajaya Indah", "Surabaya", "06:00", "21:30"],
  ["BP Legok", "Tangerang Kabupaten", "07:00", "21:30"],
  ["BP Margorejo Surabaya", "Surabaya", "06:00", "21:30"],
  ["BP Meruya", "Jakarta Barat", "07:00", "21:00"],
  ["BP Metland", "Tangerang Kabupaten", "06:00", "23:15"],
  ["BP Pemuda Surabaya", "Surabaya", "06:00", "22:45"],
  ["BP Raffless", "Depok", "07:00", "21:30"],
  ["Bandung Electronic Center", "Bandung Kabupaten", "10:00", "20:30"],
  ["Bangkalan Madura", "Bangkalan", "00:01", "23:19"],
  ["Banjaran Adiwerna", "Tegal Kabupaten", "07:00", "22:30"],
  ["Batam City Square", "Batam", "09:30", "21:30"],
  ["Bayfront Mall Batam", "Batam", "06:00", "20:30"],
  ["Baywalk Mall Pluit", "Jakarta Utara", "10:00", "21:05"],
  ["Belopa Luwu", "Luwu", "08:00", "23:19"],
  ["Beltway Office Park", "Jakarta Selatan", "07:00", "18:15"],
  ["Bendul Merisi Surabaya", "Surabaya", "00:01", "23:19"],
  ["Biak Jakarta Pusat", "Jakarta Pusat", "00:01", "23:19"],
  ["Big Mall Samarinda", "Samarinda", "10:00", "22:00"],
  ["Bintan Center Tanjung Pinang", "Tanjung Pinang", "07:00", "22:25"],
  ["Bintaro Exchange", "Tangerang Kabupaten", "10:00", "21:15"],
  ["Bintaro Plaza", "Tangerang Selatan", "10:00", "21:30"],
  ["Bintaro Sektor 3 Tangerang Selatan", "Tangerang Selatan", "00:01", "23:15"],
  ["Bintaro Sektor 9", "Tangerang Kota", "00:01", "23:19"],
  ["Blok M Plaza (6th Floor)", "Jakarta Selatan", "10:00", "21:30"],
  ["Blok M Plaza (LG)", "Jakarta Selatan", "08:00", "21:30"],
  ["Bogor Great Mall", "Bogor Kabupaten", "09:50", "21:30"],
  ["Bojongsari Sawangan", "Depok", "00:01", "23:19"],
  ["Bondowoso Malang", "Malang Kota", "00:01", "23:19"],
  ["Botani Square", "Bogor Kabupaten", "10:00", "21:15"],
  ["Botania 2", "Batam", "07:00", "23:10"],
  ["Botania Batam", "Batam", "06:45", "23:19"],
  ["Boulevard Golf Island English 1 PIK", "Jakarta Utara", "07:00", "21:00"],
  ["Buaran Serpong", "Tangerang Selatan", "00:01", "23:19"],
  ["Bukit Serua Ciputat", "Tangerang Selatan", "00:01", "23:19"],
  ["Burangrang Bandung", "Bandung Kota", "00:01", "23:19"],
  ["Cambridge City Square", "Medan", "09:00", "21:30"],
  ["Ceger, Jakarta Timur", "Jakarta Timur", "07:00", "21:30"],
  ["Cemara Angin Jakarta Utara", "Jakarta Utara", "07:00", "23:19"],
  ["Cemara Asri Boulevard", "Deli Serdang", "07:00", "23:19"],
  ["Central Grand Indonesia 2nd Floor", "Jakarta Pusat", "08:00", "21:30"],
  ["Central Park 1", "Jakarta Barat", "10:00", "21:30"],
  ["Central Park 2", "Jakarta Barat", "10:00", "21:30"],
  ["Centre Point Medan", "Medan", "08:00", "21:30"],
  ["Chigo BP Delatinos", "Tangerang Kota", "08:00", "21:30"],
  ["Chigo Ruko Cempaka Putih", "Jakarta Pusat", "08:30", "21:00"],
  ["Chigo Ruko OCBC Medan", "Medan", "07:00", "23:15"],
  ["Chigo x Flip Supermall Karawaci", "Tangerang Kabupaten", "10:00", "22:00"],
  ["Chigo x Flip Tangcity Mall", "Tangerang Kota", "10:00", "21:30"],
  ["Cibabat Cimahi", "Cimahi", "00:01", "23:19"],
  ["Cibadak Sukabumi", "Sukabumi Kota", "07:00", "22:30"],
  ["Cibinong City Mall", "Bogor Kota", "10:00", "21:15"],
  ["Cibubur (Drive Thru)", "Bekasi Kota", "00:01", "23:19"],
  ["Cihampelas Walk", "Bandung Kabupaten", "09:30", "21:30"],
  ["Cik Ditiro Menteng", "Jakarta Pusat", "06:10", "21:20"],
  ["Cikajang", "Jakarta Selatan", "00:01", "23:19"],
  ["Cikarang Avenue", "Bekasi Kabupaten", "07:00", "22:30"],
  ["Cilandak Town Square", "Jakarta Selatan", "10:00", "21:30"],
  ["Cilangkap", "Jakarta Timur", "07:00", "21:30"],
  ["Cilegon Centre Mall", "Cilegon", "10:00", "21:30"],
  ["Cilendek Bogor", "Bogor Kota", "07:30", "22:15"],
  ["Cilincing Landak Jakarta Utara", "Jakarta Utara", "00:01", "23:19"],
  ["Cinere Mall", "Depok", "07:00", "21:15"],
  ["Cinere Raya English 1 Cinere", "Depok", "07:00", "21:15"],
  ["Cipete Raya", "Jakarta Selatan", "00:01", "23:19"],
  ["Ciputra World Surabaya", "Surabaya", "08:00", "21:00"],
  ["Citra Garden Serpong English 1 Cisauk", "Tangerang Kabupaten", "07:00", "21:30"],
  ["Citra Grand Semarang", "Semarang Kota", "07:00", "23:00"],
  ["Citra Raya Unesa", "Surabaya", "00:01", "23:19"],
  ["Citra Tower Kemayoran", "Jakarta Pusat", "08:00", "21:30"],
  ["Citraland Banjarmasin", "Banjarmasin", "07:00", "23:15"],
  ["Citraland Helvetia", "Deli Serdang", "07:00", "23:19"],
  ["City Plaza Kotabumi", "Tangerang Kabupaten", "10:00", "21:30"],
  ["D'Mall Depok", "Depok", "07:00", "21:15"],
  ["DP Mall", "Semarang Kabupaten", "10:00", "21:30"],
  ["Danau Semayang Tenggarong", "Kutai Kartanegara", "00:01", "23:19"],
  ["Danau Toba Samarinda", "Samarinda", "00:01", "23:15"],
  ["Dapur Kitchen Bekasi", "Bekasi Kota", "06:00", "22:30"],
  ["Dapur Kitchen Palmerah", "Jakarta Barat", "07:00", "22:00"],
  ["Deli Park", "Medan", "09:00", "21:30"],
  ["Diponegoro Sidoarjo", "Sidoarjo", "06:30", "21:30"],
  ["Diponegoro Surabaya", "Surabaya", "00:01", "23:19"],
  ["Diponegoro Temanggung", "Temanggung", "00:10", "22:59"],
  ["District 1 Meikarta", "Bekasi Kota", "08:00", "21:30"],
  ["Djunjunan Pasteur Bandung (Drive Thru)", "Bandung Kota", "00:01", "23:19"],
  ["Dr Radjiman Surakarta", "Surakarta (Solo)", "00:01", "23:19"],
  ["Dramaga Bogor", "Bogor Kabupaten", "00:01", "23:19"],
  ["Drive Thru Pancing Medan", "Medan", "00:01", "23:19"],
  ["Duta Mall Banjarmasin", "Banjarmasin", "09:00", "21:30"],
  ["E WALK BALIKPAPAN", "Balikpapan", "10:00", "21:20"],
  ["Eastvara BSD", "Tangerang Kabupaten", "08:00", "21:30"],
  ["Emporium Pluit", "Jakarta Utara", "10:00", "21:30"],
  ["Enggano", "Jakarta Utara", "00:01", "23:19"],
  ["English 1 Hayam Wuruk Bali", "Denpasar", "07:00", "22:00"],
  ["Epicentrum Walk", "Jakarta Selatan", "07:00", "20:00"],
  ["FMIPA UI", "Depok", "08:00", "15:15"],
  ["FX Sudirman", "Jakarta Pusat", "09:00", "21:30"],
  ["Fairway Nine", "Surabaya", "09:00", "21:00"],
  ["Fajar Indah Solo", "Surakarta (Solo)", "00:01", "23:19"],
  ["Fakultas Kedokteran UPH", "Tangerang Kota", "06:00", "20:30"],
  ["Food Centrum Sunter", "Jakarta Utara", "10:00", "20:00"],
  ["Food Court PIM 1 - Area 51", "Jakarta Selatan", "10:00", "21:30"],
  ["Food Court PIM 3", "Jakarta Selatan", "10:00", "21:30"],
  ["Food Hub Cyber Tower 2", "Jakarta Selatan", "07:30", "16:15"],
  ["Gaia Mall Pontianak", "Kubu Raya", "10:00", "21:30"],
  ["Gajah Mada Mediterania", "Jakarta Barat", "00:01", "23:19"],
  ["Galuh Mas Karawang", "Karawang", "00:01", "23:19"],
  ["Gama Tower", "Jakarta Selatan", "07:00", "18:00"],
  ["Gandaria City", "Jakarta Selatan", "08:00", "21:30"],
  ["Gandaria City (Island)", "Jakarta Selatan", "10:00", "22:00"],
  ["Gandaria Kramat Pela", "Jakarta Selatan", "00:01", "23:19"],
  ["Garuda Head Quarter", "Tangerang Kota", "07:30", "19:00"],
  ["Gatot Subroto Medan (Drive Thru)", "Medan", "00:01", "23:19"],
  ["Gedong", "Jakarta Timur", "06:15", "23:15"],
  ["Gedung Aurum", "Jakarta Selatan", "07:00", "21:15"],
  ["Gedung GKBI", "Jakarta Pusat", "07:00", "18:00"],
  ["Gedung KAI Veteran", "Semarang Kota", "06:00", "21:30"],
  ["Geluran (DT)", "Sidoarjo", "00:05", "23:20"],
  ["Godean Yogyakarta", "Yogyakarta", "00:01", "23:19"],
  ["Golden City Batam", "Batam", "00:01", "23:19"],
  ["Golden Road English 1 BSD", "Tangerang Selatan", "07:00", "21:30"],
  ["Grage Mall Cirebon", "Cirebon Kota", "08:00", "21:30"],
  ["Graha CIMB Niaga", "Jakarta Selatan", "07:00", "18:30"],
  ["Graha Emerald English 1 Gading Serpong", "Tangerang Kabupaten", "07:00", "21:30"],
  ["Graha POS RE Martadinata", "Bandung Kota", "07:00", "23:19"],
  ["Graha Pena Surabaya (Relokasi)", "Surabaya", "06:00", "20:30"],
  ["Graha Raya Pinang Tangerang (FCK)", "Tangerang Kota", "00:01", "23:19"],
  ["Grand Batam Mall", "Batam", "10:00", "21:30"],
  ["Grand Batavia (Drive Thru)", "Tangerang Kota", "09:00", "23:00"],
  ["Grand Cakung Mall", "Jakarta Timur", "09:00", "20:00"],
  ["Grand Eastern Surabaya", "Surabaya", "00:05", "23:15"],
  ["Grand Harvest Surabaya", "Surabaya", "06:00", "21:30"],
  ["Grand Icon Caman", "Bekasi Kota", "07:00", "21:00"],
  ["Grand Residence City", "Bekasi Kabupaten", "07:00", "22:30"],
  ["Grapari Telkomsel Mall Kelapa Gading 3", "Jakarta Utara", "10:00", "21:30"],
  ["Green Pramuka Square", "Jakarta Pusat", "10:00", "21:30"],
  ["Green Terrace Mall", "Jakarta Timur", "10:00", "21:30"],
  ["Hos Cokroaminoto Ciledug", "Tangerang Kota", "00:01", "23:19"],
  ["Hyfresh Bojongsari", "Depok", "08:30", "21:00"],
  ["Ibrahim Adjie Bandung", "Bandung Kota", "00:30", "23:00"],
  ["Intiland Tower", "Jakarta Pusat", "07:00", "18:30"],
  ["Irian Supermarket Marelan", "Medan", "08:45", "21:25"],
  ["JB Tower", "Jakarta Pusat", "07:00", "18:15"],
  ["JKT Living Star", "Jakarta Timur", "07:00", "22:30"],
  ["Jalan Panjang Kelapa Dua", "Jakarta Barat", "00:05", "23:15"],
  ["Jambi Prima Mall", "Jambi", "09:00", "21:00"],
  ["Jaticempaka Kota Bekasi", "Bekasi Kota", "07:00", "22:15"],
  ["Jatinangor Town Square", "Sumedang", "10:00", "20:30"],
  ["Jemursari Surabaya", "Surabaya", "00:01", "23:00"],
  ["Jl Kartini Pangkal Pinang", "Pangkal Pinang", "00:01", "23:19"],
  ["Jl. Majapahit No. 324 Semarang", "Semarang Kota", "06:00", "22:30"],
  ["Jl. Raya Bogor Jakarta Timur (DT)", "Jakarta Timur", "00:01", "23:19"],
  ["Jogja City Mall", "Yogyakarta", "10:00", "21:30"],
  ["K Square Mall Batam", "Batam", "08:10", "21:30"],
  ["KK Ruko Kaliurang KM5 Bawah", "Yogyakarta", "00:01", "23:19"],
  ["Kabanjahe Karo", "Karo", "00:01", "23:19"],
  ["Kalibata City", "Jakarta Selatan", "00:01", "23:19"],
  ["Kantor Pos Banjarmasin", "Banjarmasin", "00:01", "23:15"],
  ["Kapten Sudibyo Tegal", "Tegal Kota", "07:00", "23:00"],
  ["Karawang Central Plaza", "Karawang", "10:00", "21:30"],
  ["Kartini Jepara", "Jepara", "00:01", "23:19"],
  ["Kawasan Megamas Manado", "Manado", "00:01", "23:19"],
  ["Kebayoran Lama", "Jakarta Selatan", "00:01", "22:30"],
  ["Kemang Bogor", "Bogor Kabupaten", "07:00", "21:30"],
  ["Kemang Timur", "Jakarta Selatan", "07:00", "21:15"],
  ["Kemayoran (Drive Thru)", "Jakarta Pusat", "00:01", "23:19"],
  ["Kenangan Heritage", "Jakarta Pusat", "08:00", "21:30"],
  ["Kenangan Signature Agora Mall", "Jakarta Pusat", "10:00", "21:30"],
  ["Kenangan Signature Botani Square", "Bogor Kota", "08:00", "21:30"],
  ["Kenangan Signature Galaxy Mall 3", "Surabaya", "10:00", "21:30"],
  ["Kenangan Signature Mall of Indonesia", "Jakarta Utara", "10:00", "21:15"],
  ["Kenangan Signature One Satrio", "Jakarta Selatan", "07:00", "21:30"],
  ["Kenangan Signature Pakuwon City Mall", "Surabaya", "10:00", "21:00"],
  ["Kenangan Signature SMB", "Bandung Kota", "10:00", "21:30"],
  ["Kenangan Signature Sun Plaza", "Medan", "09:00", "21:30"],
  ["Kenten Food Market", "Palembang", "07:00", "21:30"],
  ["Keprabon Surakarta", "Surakarta (Solo)", "00:01", "23:19"],
  ["Kepu Selatan Jakarta Pusat", "Jakarta Pusat", "00:01", "23:19"],
  ["Ketintang UNESA", "Surabaya", "00:01", "23:19"],
  ["Kol. Sugiono Duren Sawit", "Jakarta Pusat", "00:01", "23:19"],
  ["Kopi KopKen Alfamidi H. Mansur Gondrong", "Tangerang Kota", "07:00", "22:00"],
  ["Kopindosat Kebagusan", "Jakarta Selatan", "07:00", "23:00"],
  ["Kota Baru Jogja", "Yogyakarta", "00:01", "23:19"],
  ["Kota Kasablanka", "Jakarta Selatan", "07:00", "21:30"],
  ["Kraksaan Probolinggo", "Probolinggo Kota", "07:00", "21:30"],
  ["Krian Sidoarjo", "Sidoarjo", "00:01", "23:19"],
  ["Kualanamu Airport - Departure", "Deli Serdang", "03:00", "20:30"],
  ["Kukusan UI Depok", "Depok", "00:01", "23:00"],
  ["Kupang Jaya Surabaya", "Surabaya", "00:01", "23:19"],
  ["Kusuma Kebumen", "Kebumen", "08:00", "20:30"],
  ["Kyai Maja", "Jakarta Selatan", "07:00", "23:19"],
  ["LA Terrace", "Jakarta Selatan", "00:10", "23:00"],
  ["La Codefin Kemang", "Jakarta Selatan", "07:00", "21:30"],
  ["Lagoon Avenue Sungkono", "Surabaya", "09:00", "20:30"],
  ["Langsa Aceh", "Langsa", "09:00", "22:15"],
  ["Lebak Bulus 1", "Jakarta Selatan", "00:01", "23:19"],
  ["Lenteng Agung (Drive Thru)", "Jakarta Selatan", "00:01", "23:19"],
  ["Lepo Lepo Kendari", "Kendari", "00:01", "23:19"],
  ["Letjen Suprapto Cempaka Putih", "Jakarta Pusat", "06:00", "23:19"],
  ["Letjend Suprapto Subang", "Subang", "07:00", "23:10"],
  ["Level 21 Mall Bali", "Denpasar", "10:00", "22:00"],
  ["Lippo Cikarang", "Bekasi Kabupaten", "08:00", "22:10"],
  ["Lippo Icon Cibubur", "Jakarta Timur", "10:00", "21:30"],
  ["Lippo Mall Kemang", "Jakarta Selatan", "10:00", "21:30"],
  ["Lippo Mall Nusantara", "Jakarta Selatan", "10:00", "21:30"],
  ["Lippo Mall Puri", "Jakarta Barat", "10:00", "21:45"],
  ["Lippo Mall Puri 2", "Jakarta Barat", "08:10", "21:45"],
  ["Lippo Plaza Batu", "Malang Kota", "10:00", "20:30"],
  ["Lippo Plaza Jogja", "Yogyakarta", "10:00", "20:00"],
  ["Lippo Plaza KJI", "Jakarta Timur", "10:00", "21:30"],
  ["Living Plaza Bintaro", "Tangerang Selatan", "07:00", "21:15"],
  ["Living Plaza Cinere Depok", "Depok", "07:00", "21:30"],
  ["Living Plaza Jababeka", "Bekasi Kabupaten", "08:00", "21:30"],
  ["Living World Alam Sutera", "Tangerang Kabupaten", "10:00", "21:30"],
  ["Living World Grand Wisata", "Bekasi Kota", "10:00", "21:30"],
  ["Living World Kota Wisata", "Bogor Kabupaten", "10:00", "21:30"],
  ["Living World Pekanbaru", "Pekanbaru", "10:00", "21:30"],
  ["Lodaya Bogor", "Bogor Kota", "07:00", "22:00"],
  ["Lokasari Square", "Jakarta Barat", "10:00", "21:30"],
  ["Lotte Mall Jakarta (LG)", "Jakarta Selatan", "07:00", "21:30"],
  ["Lottemart Bintaro", "Tangerang Selatan", "07:00", "21:10"],
  ["Lumimuut Manado", "Manado", "00:01", "23:19"],
  ["M Kahfi", "Depok", "00:01", "23:19"],
  ["M Ten", "Jakarta Selatan", "08:00", "17:30"],
  ["M Toha Bandung", "Bandung Kota", "00:01", "23:19"],
  ["MERR Rungkut Surabaya (DT)", "Surabaya", "00:01", "23:19"],
  ["MRT Bundaran HI x BLU", "Jakarta Pusat", "07:00", "20:30"],
  ["Malang Town Square Mall", "Malang Kota", "07:30", "20:30"],
  ["Mall @BASSURA CITY", "Jakarta Timur", "10:00", "21:30"],
  ["Mall Ambasador", "Jakarta Selatan", "10:00", "20:30"],
  ["Mall Artha Gading", "Jakarta Utara", "09:30", "21:30"],
  ["Mall Balekota Tangerang", "Tangerang Kabupaten", "09:00", "20:30"],
  ["Mall Cipinang Indah", "Jakarta Timur", "10:00", "21:30"],
  ["Mall Ciputra Cibubur", "Bekasi Kota", "10:00", "21:30"],
  ["Mall Ciputra Jakarta", "Jakarta Barat", "10:00", "21:00"],
  ["Mall Ciputra Semarang", "Semarang Kota", "10:00", "21:30"],
  ["Mall Ekalokasari", "Bogor Kota", "10:00", "20:30"],
  ["Mall Graha Cijantung", "Jakarta Timur", "10:00", "20:30"],
  ["Mall Kelapa Gading 3", "Jakarta Utara", "09:00", "22:00"],
  ["Mall SKA Pekanbaru", "Pekanbaru", "10:00", "21:30"],
  ["Mall Taman Anggrek Jakarta", "Jakarta Barat", "10:00", "21:30"],
  ["Mall of Serang", "Serang Kabupaten", "10:00", "21:30"],
  ["Mampang", "Jakarta Selatan", "00:05", "23:00"],
  ["Manado Town Square", "Manado", "10:00", "21:30"],
  ["Mangga Dua Square", "Jakarta Utara", "08:00", "20:30"],
  ["Mangkuluhur City (HANA)", "Jakarta Selatan", "07:30", "17:30"],
  ["Manhattan Time Square", "Medan", "09:00", "21:30"],
  ["Manukan Wetan Surabaya", "Surabaya", "00:01", "23:19"],
  ["Marchand Hype Station", "Tangerang Selatan", "07:00", "21:15"],
  ["Margo City Depok", "Depok", "10:00", "21:30"],
  ["Margoyoso Jepara", "Jepara", "00:01", "23:19"],
  ["Marktlane Sentul", "Bogor Kabupaten", "08:00", "21:15"],
  ["Mayapada Hospital", "Jakarta Selatan", "07:00", "21:30"],
  ["Medan Fair", "Medan", "09:00", "21:30"],
  ["Mega Bekasi Hypermall", "Bekasi Kabupaten", "10:00", "20:15"],
  ["Mega Regency Bekasi", "Bekasi Kabupaten", "07:00", "23:00"],
  ["Megamall Batam", "Batam", "09:45", "21:20"],
  ["Menara Imperium", "Jakarta Selatan", "07:00", "18:00"],
  ["Menara Jamsostek", "Jakarta Selatan", "07:00", "18:00"],
  ["Menara Karya", "Jakarta Selatan", "07:00", "18:00"],
  ["Menara Mandiri", "Jakarta Selatan", "07:00", "18:00"],
  ["Menara Standard Chartered", "Jakarta Selatan", "07:00", "17:30"],
  ["Menoreh Semarang", "Semarang Kota", "00:01", "23:19"],
  ["Merdeka Palembang", "Palembang", "00:01", "23:19"],
  ["Mertoyudan Kedungdowo Magelang", "Magelang Kabupaten", "00:01", "23:19"],
  ["Metro Indah Mall", "Bandung Kabupaten", "08:00", "21:30"],
  ["Metro Lampung", "Bandar Lampung", "08:00", "21:30"],
  ["Metro Park Residence", "Jakarta Barat", "07:00", "21:30"],
  ["Metropolitan Cibubur", "Bogor Kota", "08:00", "21:30"],
  ["Metropolitan City Pekanbaru", "Pekanbaru", "10:00", "21:00"],
  ["Metropolitan Mall Bekasi", "Bekasi Kabupaten", "10:00", "21:30"],
  ["Millennium City", "Bogor Kota", "07:00", "21:00"],
  ["Multatuli Medan", "Medan", "00:01", "23:19"],
  ["Mutiara Gading City Bekasi", "Bekasi Kabupaten", "07:00", "22:30"],
  ["Naga Supermarket Hankam", "Bekasi Kota", "07:00", "22:00"],
  ["Naga Swalayan Ciracas", "Jakarta Timur", "07:00", "21:30"],
  ["Nani Wartabone Gorontalo", "Gorontalo Kota", "00:01", "23:19"],
  ["Nganjuk Jawa Timur", "Nganjuk", "00:01", "23:19"],
  ["Ngawi", "Ngawi", "00:01", "23:19"],
  ["One Bell Park Cinere", "Jakarta Selatan", "08:00", "21:30"],
  ["Onzo Harvest City", "Bekasi Kota", "07:00", "21:30"],
  ["Opi Mall", "Palembang", "10:00", "21:30"],
  ["PIM 2", "Jakarta Selatan", "10:00", "21:30"],
  ["Pacific Mall Tegal", "Tegal Kota", "10:00", "21:00"],
  ["Pacific Place", "Jakarta Selatan", "08:00", "21:30"],
  ["Padang Merdeka Bintaro", "Tangerang Selatan", "07:00", "21:10"],
  ["Padel Villa Sektor 4", "Tangerang Selatan", "07:00", "21:00"],
  ["Pagedangan Tangerang Selatan", "Tangerang Kabupaten", "07:00", "21:30"],
  ["Pahlawan Sidoarjo", "Sidoarjo", "00:01", "23:19"],
  ["Pajajaran Bandung", "Bandung Kota", "00:01", "23:19"],
  ["Pakelan Magelang (Container)", "Magelang Kabupaten", "07:00", "21:00"],
  ["Pakuwon Jogja", "Yogyakarta", "10:00", "21:30"],
  ["Pakuwon Mall", "Surabaya", "10:00", "21:30"],
  ["Pakuwon Mall Bekasi Island", "Bekasi Kota", "10:00", "21:30"],
  ["Pal 3 Banjarmasin", "Banjarmasin", "07:00", "23:15"],
  ["Palembang Indah Mall", "Palembang", "09:45", "21:30"],
  ["Palu Arena", "Palu", "08:00", "23:00"],
  ["Pamekasan Madura", "Pamekasan", "00:01", "23:19"],
  ["Panakkukang Mall", "Makassar", "10:00", "21:30"],
  ["Panbil Mall Batam", "Batam", "10:00", "21:15"],
  ["Pancoran China Town", "Jakarta Barat", "08:00", "18:30"],
  ["Pancoran Mas Depok", "Depok", "00:01", "23:19"],
  ["Paniki Manado", "Manado", "08:00", "21:30"],
  ["Paragon Mall Semarang", "Semarang Kabupaten", "10:00", "21:30"],
  ["Paris Van Java", "Bandung Kabupaten", "09:30", "21:30"],
  ["Park Serpong Legok", "Tangerang Kota", "06:45", "22:00"],
  ["Pasar Atom Mall", "Surabaya", "10:00", "17:00"],
  ["Pasar Jaya Teluk Gong 2", "Jakarta Utara", "00:01", "23:19"],
  ["Pasar Kenari (Bondex)", "Jakarta Pusat", "07:00", "17:15"],
  ["Pasar Kota Pondok Gede", "Bekasi Kota", "09:00", "21:30"],
  ["Pasar Lama Tangerang", "Tangerang Kota", "00:30", "23:15"],
  ["Pasar Minggu Jakarta Selatan", "Jakarta Selatan", "00:01", "23:19"],
  ["Pasar Pagi Mangga Dua", "Jakarta Utara", "08:00", "20:30"],
  ["Pasaraya Blok M", "Jakarta Selatan", "07:00", "20:30"],
  ["Pejanggik Mataram", "Mataram", "07:00", "23:00"],
  ["Pelabuhan Ratu", "Sukabumi Kota", "07:00", "23:00"],
  ["Pemuda Demak", "Demak", "00:01", "23:19"],
  ["Pemuda Jepara", "Jepara", "00:01", "23:19"],
  ["Pemuda Kota Magelang", "Magelang Kota", "00:01", "23:19"],
  ["Pendidikan Mataram", "Mataram", "07:05", "23:00"],
  ["Pengasinan Bekasi", "Bekasi Kota", "00:10", "23:19"],
  ["Perak Surabaya", "Surabaya", "00:01", "23:19"],
  ["Permata Cimanggis Depok", "Depok", "07:00", "21:30"],
  ["Pertamina 14.202.113 Tembung Medan", "Medan", "07:00", "21:30"],
  ["Pertamina 14.203.1117 Semayang Medan", "Medan", "08:00", "22:30"],
  ["Pertamina 14.203.1156 Lubuk Pakam Medan", "Medan", "07:00", "23:19"],
  ["Pertamina 14.203.116 Sunggal Medan", "Medan", "08:00", "22:30"],
  ["Pertamina 14.211.205 A. Yani Pematang Siantar", "Pematang Siantar", "07:00", "21:30"],
  ["Pertamina 14.251.583 Khatib Sulaeman Padang", "Padang", "07:00", "22:30"],
  ["Pertamina 142011144 Lau Chi", "Medan", "08:00", "22:00"],
  ["Pertamina 34-11609 Joglo", "Jakarta Barat", "00:01", "23:19"],
  ["Pertamina 34-11708 Duri Kosambi", "Jakarta Barat", "07:00", "21:30"],
  ["Pertamina 34-11803 Daan Mogot", "Jakarta Barat", "07:00", "21:45"],
  ["Pertamina 34-16303 Jampang Parung", "Bogor Kota", "00:01", "23:19"],
  ["Pertamina 34-16920 Cilangkap", "Depok", "07:00", "23:00"],
  ["Pertamina 34.10206 Hanglekir", "Jakarta Pusat", "07:00", "20:00"],
  ["Pertamina 34.116.12 Meruya Utara", "Jakarta Barat", "07:00", "21:30"],
  ["Pertamina 34.11711 Cendrawasih Cengkareng", "Jakarta Barat", "08:00", "21:15"],
  ["Pertamina 34.14413 Kemayoran", "Jakarta Pusat", "07:00", "21:15"],
  ["Pertamina 34.15131 Duta Garden", "Tangerang Kota", "07:00", "21:30"],
  ["Pertamina 34.17131 Rawalumbu", "Bekasi Kota", "07:10", "22:00"],
  ["Pertamina 34.40236 Laswi", "Bandung Kota", "06:00", "22:30"],
  ["Pertamina 34.40310 Cibiru", "Bandung Kota", "00:01", "23:19"],
  ["Pertamina 34.40314 Cicalengka", "Bandung Kota", "08:00", "22:30"],
  ["Pertamina 34.40316 Baleendah", "Bandung Kota", "08:00", "22:19"],
  ["Pertamina 34.40502 Kota Cimahi", "Cimahi", "06:00", "23:10"],
  ["Pertamina 34.41212 Rawa Badak Subang", "Subang", "07:00", "22:15"],
  ["Pertamina 34.413.28 Wadas Karawang", "Karawang", "06:10", "21:15"],
  ["Pertamina 34.46106 Rancabango", "Tasikmalaya Kota", "07:00", "22:30"],
  ["Pertamina 41.502.02 Kaliwiru", "Semarang Kota", "06:00", "22:30"],
  ["Pertamina 44.501.19 Pamularsih", "Semarang Kota", "06:00", "21:30"],
  ["Pertamina 44.531.23 Karanglewas", "Banyumas", "08:00", "22:30"],
  ["Pertamina 44.564.04 Baledono Magelang", "Magelang Kabupaten", "09:00", "20:30"],
  ["Pertamina 44.574.03 Jonggrangan Klaten", "Klaten", "09:30", "22:30"],
  ["Pertamina 54.60.115 Sutorejo", "Surabaya", "06:00", "21:30"],
  ["Pertamina 54.601.42 Kenjeran Surabaya", "Surabaya", "06:00", "21:30"],
  ["Pertamina 54.612.36 Jenggolo", "Sidoarjo", "00:05", "22:45"],
  ["Pertamina 54.612.55 Tropodo Sidoarjo", "Sidoarjo", "00:01", "23:19"],
  ["Pertamina 54.612.58 Waru", "Sidoarjo", "06:00", "21:30"],
  ["Pertamina 54.612.63 Juanda Sidoarjo", "Sidoarjo", "06:00", "21:30"],
  ["Pertamina 54.61208 Gedangan", "Sidoarjo", "00:01", "23:19"],
  ["Pertamina 54.61252 Gelam Sidoarjo", "Sidoarjo", "07:00", "21:30"],
  ["Pertamina 54.631.05 Panjaitan Madiun", "Madiun Kota", "07:00", "21:30"],
  ["Pertamina 54.651.63 Plaosan Blimbing", "Malang Kota", "06:30", "21:00"],
  ["Pertamina 74.951.08 Sario Manado", "Manado", "08:00", "21:30"],
  ["Pertamina AR Hakim Medan", "Medan", "07:00", "23:10"],
  ["Pertamina Alam Sutra", "Tangerang Kabupaten", "07:00", "22:30"],
  ["Pertamina BSD", "Tangerang Kota", "00:01", "23:19"],
  ["Pertamina Benggala Yumaga Serang", "Serang Kota", "00:01", "22:50"],
  ["Pertamina Bulak Kapal", "Bekasi Kota", "07:00", "22:30"],
  ["Pertamina COCO 31.103.03 Cikini", "Jakarta Pusat", "00:01", "23:19"],
  ["Pertamina COCO 31.151.02 Modernland", "Tangerang Kota", "07:00", "21:00"],
  ["Pertamina COCO 41.552.01 Laksda Adisucipto Yogyakarta", "Yogyakarta", "00:01", "23:19"],
  ["Pertamina COCO 51.601.65 Jemusari Surabaya", "Surabaya", "06:30", "21:30"],
  ["Pertamina COCO 61.751.01 Kesuma Bangsa Samarinda", "Samarinda", "08:05", "22:15"],
  ["Pertamina Cibitung Bekasi", "Bekasi Kabupaten", "07:00", "22:30"],
  ["Pertamina Cibogo", "Bogor Kabupaten", "00:10", "22:30"],
  ["Pertamina Cikaret Cibinong", "Bogor Kota", "07:15", "20:15"],
  ["Pertamina Cikupa", "Tangerang Kabupaten", "07:00", "21:15"],
  ["Pertamina Ciputat", "Tangerang Selatan", "00:01", "23:19"],
  ["Pertamina Citra Raya Tangerang", "Tangerang Kota", "07:00", "22:30"],
  ["Pertamina DODO 64.751.14 Jl.Urip Sumoharjo", "Samarinda", "07:00", "22:15"],
  ["Pertamina DODO Cirendeu Raya", "Tangerang Selatan", "07:00", "21:15"],
  ["Pertamina DODO Curug", "Tangerang Kota", "07:00", "21:30"],
  ["Pertamina DODO Pertamina Batang Kuis Medan", "Medan", "08:00", "21:30"],
  ["Pertamina DODO Pertamina Gas Alam", "Depok", "07:00", "21:30"],
  ["Pertamina DODO Pertamina Pajajaran Bogor", "Bogor Kota", "07:00", "22:00"],
  ["Pertamina Gas Station 54.651.75 Karanglo Malang", "Malang Kabupaten", "06:15", "23:00"],
  ["Pertamina Gresik", "Gresik", "06:00", "21:30"],
  ["Pertamina H. Anif Cemara Asri", "Medan", "07:00", "23:19"],
  ["Pertamina Jababeka II", "Bekasi Kabupaten", "06:00", "21:30"],
  ["Pertamina Jalan Panjang", "Jakarta Barat", "07:00", "21:15"],
  ["Pertamina Jatake", "Tangerang Kota", "07:00", "21:30"],
  ["Pertamina Jatiwaringin", "Bekasi Kabupaten", "07:00", "21:15"],
  ["Pertamina Juanda Depok", "Depok", "07:00", "21:30"],
  ["Pertamina Kampung Sawah / Bojong Gede", "Bogor Kota", "07:15", "22:30"],
  ["Pertamina Karang Asam", "Samarinda", "00:01", "23:19"],
  ["Pertamina Kartini", "Depok", "06:40", "21:20"],
  ["Pertamina Kedung Halang", "Bogor Kota", "07:00", "21:15"],
  ["Pertamina Laut Dendang", "Deli Serdang", "08:00", "21:30"],
  ["Pertamina Limo Raya", "Depok", "07:00", "23:00"],
  ["Pertamina MH Thamrin Serpong", "Tangerang Kota", "07:00", "21:30"],
  ["Pertamina Marindal Medan", "Medan", "00:01", "23:19"],
  ["Pertamina Mayor Oking Cibinong", "Bogor Kabupaten", "00:01", "23:00"],
  ["Pertamina Palmerah Utara", "Jakarta Barat", "00:01", "23:19"],
  ["Pertamina Panjang Jiwo", "Surabaya", "07:00", "21:30"],
  ["Pertamina Panjang Kelapa Dua", "Jakarta Barat", "00:01", "23:00"],
  ["Pertamina Pasar Kemis", "Tangerang Kota", "07:15", "22:00"],
  ["Pertamina Pasar Sapi Veteran Salatiga", "Salatiga", "07:25", "21:30"],
  ["Pertamina Pengasinan", "Bekasi Kota", "07:00", "22:45"],
  ["Pertamina Pondok Kacang", "Tangerang Kota", "07:00", "21:30"],
  ["Pertamina Puspitek", "Tangerang Selatan", "07:00", "22:30"],
  ["Pertamina S. Parman", "Jakarta Barat", "07:00", "21:10"],
  ["Pertamina Samsat Jelutung", "Jambi", "07:30", "21:30"],
  ["Pertamina Sangiang Jaya", "Tangerang Kota", "07:00", "21:30"],
  ["Pertamina Satu Maret Kalideres", "Jakarta Barat", "07:00", "21:30"],
  ["Pertamina Sawangan Baru Depok", "Depok", "00:01", "23:19"],
  ["Pertamina Selayang Utama", "Medan", "07:00", "22:30"],
  ["Pertamina Singapore Station Belawan", "Medan", "07:00", "21:30"],
  ["Pertamina Sisingamangaraja Medan", "Medan", "07:00", "23:19"],
  ["Pertamina Tanjung Morawa", "Deli Serdang", "08:00", "22:19"],
  ["Pertamina Teluk Jambe", "Karawang", "08:00", "21:30"],
  ["Pertamina Tigaraksa", "Tangerang Kota", "07:00", "21:30"],
  ["Pettarani Makassar", "Makassar", "00:01", "23:19"],
  ["Plaza Asia", "Tasikmalaya Kota", "08:30", "21:30"],
  ["Plaza Atrium", "Jakarta Pusat", "10:00", "21:15"],
  ["Plaza Bintaro Satoe (Superindo)", "Jakarta Selatan", "06:30", "21:45"],
  ["Plaza Bunsay (Drive Thru)", "Balikpapan", "00:01", "23:19"],
  ["Plaza Indonesia", "Jakarta Pusat", "07:00", "21:30"],
  ["Plaza Slipi Jaya", "Jakarta Barat", "10:00", "21:30"],
  ["Pluit Village", "Jakarta Utara", "10:00", "21:30"],
  ["Poins Square", "Jakarta Selatan", "09:30", "21:00"],
  ["Pondok Pinang", "Jakarta Selatan", "00:01", "23:19"],
  ["Pos Pengumben Jakarta Barat", "Jakarta Barat", "00:01", "23:19"],
  ["Pucang Anom Surabaya", "Surabaya", "00:01", "23:19"],
  ["Puncak Bogor", "Bogor Kabupaten", "07:00", "22:30"],
  ["Puri Indah Mall", "Jakarta Barat", "08:00", "21:45"],
  ["Pusat Grosir Cililitan", "Jakarta Timur", "09:30", "20:30"],
  ["Pusat Jantung Nasional Harapan Kita", "Jakarta Barat", "07:00", "20:30"],
  ["Pusat Mode Tanah Abang", "Jakarta Pusat", "07:00", "21:00"],
  ["Pusdiklat Depnaker", "Jakarta Timur", "07:00", "21:30"],
  ["Q-Mall Banjarbaru", "Banjarbaru", "10:00", "21:30"],
  ["Queen City Semarang", "Semarang Kota", "07:00", "21:30"],
  ["R Suprapto Purwodadi", "Grobogan", "00:01", "23:19"],
  ["RC Veteran (Container) Drive Thru", "Jakarta Selatan", "00:01", "23:19"],
  ["RS Abdul Wahab Sjahranie Samarinda", "Samarinda", "00:01", "23:19"],
  ["RS Harapan Bunda", "Jakarta Timur", "06:30", "21:30"],
  ["RS Husada (Container)", "Jakarta Pusat", "07:00", "21:30"],
  ["RS Mitra Plumbon (Container)", "Cirebon Kabupaten", "07:00", "21:30"],
  ["RS Pelni", "Jakarta Barat", "07:00", "20:30"],
  ["RS Primaya Bekasi Utara", "Bekasi Kota", "07:00", "21:30"],
  ["RS Saint Carolus Jakarta", "Jakarta Pusat", "09:00", "20:10"],
  ["RS Samarinda Medika Citra", "Samarinda", "07:30", "23:05"],
  ["RS Sentra Medika Cikarang", "Bekasi Kabupaten", "07:00", "21:30"],
  ["RS Sentra Medika Gempol", "Cirebon Kabupaten", "08:00", "20:30"],
  ["RS Yarsi Jakarta Pusat", "Jakarta Pusat", "08:00", "20:30"],
  ["RS. Polri", "Jakarta Timur", "00:01", "23:19"],
  ["RSCM Gedung Kirana", "Jakarta Pusat", "07:00", "20:30"],
  ["RSUD Sidoarjo Jawa Timur", "Sidoarjo", "06:00", "21:30"],
  ["RSUP Dr Hasan Sadikin Bandung", "Bandung Kota", "06:00", "17:30"],
  ["RSUP Dr. Sardjito Yogyakarta", "Yogyakarta", "06:00", "19:30"],
  ["Raden Saleh Ciledug", "Tangerang Kota", "07:00", "23:00"],
  ["Raden Saleh Depok", "Depok", "07:00", "23:15"],
  ["Raffles Square Juanda Jakarta", "Jakarta Pusat", "00:01", "23:19"],
  ["Ramai Malioboro", "Yogyakarta", "00:01", "23:19"],
  ["Rawa Belong Jakarta", "Jakarta Barat", "00:01", "23:19"],
  ["Rawabuntu Tangerang", "Tangerang Selatan", "00:01", "23:19"],
  ["Raya Dompak Tanjung Pinang", "Tanjung Pinang", "07:15", "22:30"],
  ["Raya Galaxy", "Surabaya", "00:01", "23:19"],
  ["Reformasi Pontianak", "Pontianak Kota", "00:01", "23:19"],
  ["Renon Bali", "Denpasar", "07:00", "21:30"],
  ["Rest Area 101", "Subang", "00:01", "23:19"],
  ["Rest Area 102", "Subang", "07:00", "23:10"],
  ["Rest Area 228A Cirebon (Container)", "Cirebon Kota", "08:00", "21:30"],
  ["Rest Area 260B", "Brebes", "09:01", "21:30"],
  ["Rest Area 360B Batang", "Batang", "08:00", "20:30"],
  ["Rest Area 725A Gresik (Container) Drive Thru", "Gresik", "06:00", "22:30"],
  ["Rest Area 792 A Tol Gempol Pasuruan (DT)", "Pasuruan Kabupaten", "00:01", "23:19"],
  ["Rest Area 792 B Tol Gempol Pasuruan", "Pasuruan Kabupaten", "00:01", "23:19"],
  ["Rest Area KM 10A Jagorawi", "Jakarta Timur", "06:00", "21:30"],
  ["Rest Area KM 13,5", "Tangerang Kota", "07:00", "21:15"],
  ["Rest Area KM 14", "Tangerang Kota", "07:00", "22:30"],
  ["Rest Area KM 19", "Bekasi Kota", "06:00", "21:30"],
  ["Rest Area KM 36B Samarinda", "Samarinda", "07:00", "21:30"],
  ["Rest Area KM 57", "Karawang", "00:01", "23:19"],
  ["Rest Area KM 597 A Solo Kertosono", "Magetan", "08:00", "21:00"],
  ["Rest Area KM 597 B Solo Kertosono", "Madiun Kabupaten", "08:00", "21:30"],
  ["Rest Area KM 62B", "Karawang", "08:00", "21:20"],
  ["Rest Area KM 65A Tol Medan - Tebing Tinggi", "Tebing Tinggi", "00:01", "23:19"],
  ["Rest Area KM 65B Tol Medan - Tebing Tinggi", "Tebing Tinggi", "00:01", "23:19"],
  ["Rest Area KM 66A (Arah ke Malang) Container", "Pasuruan Kota", "00:01", "23:19"],
  ["Rest Area KM 66B (Arah ke Surabaya) DT", "Pasuruan Kota", "00:01", "23:19"],
  ["Rest Area KM 726", "Gresik", "00:01", "23:19"],
  ["Rest Area KM 753 (Arah ke Surabaya) Non DT", "Sidoarjo", "00:01", "23:19"],
  ["Rest Area KM 754 (Arah ke Sidoarjo) DT", "Sidoarjo", "00:01", "23:19"],
  ["Rest Area KM 84A ( Arah ke Malang)", "Malang Kota", "00:01", "23:19"],
  ["Rest Area KM 88 B Cipularang", "Purwakarta", "07:00", "22:30"],
  ["Rest Area KM 88A Cipularang (Container)", "Purwakarta", "07:10", "23:15"],
  ["Rest Area KM519A Solo Ngawi", "Sragen", "07:00", "21:30"],
  ["Rest Area KM519B Solo Ngawi", "Sragen", "07:00", "21:30"],
  ["Rest Area Km 207A, Cirebon (Container)", "Cirebon Kabupaten", "08:00", "21:30"],
  ["Rest Area Km 379A (Container)", "Batang", "07:00", "21:15"],
  ["Rest Area Km 429 Semarang", "Semarang Kabupaten", "06:00", "21:30"],
  ["Rest Area Pendopo B (KM 456)", "Semarang Kota", "06:10", "22:30"],
  ["Rest Area km 72", "Purwakarta", "07:10", "21:00"],
  ["Rita Supermall Purwokerto", "Banyumas", "10:00", "21:00"],
  ["Roxy Banyuwangi", "Banyuwangi", "09:00", "20:15"],
  ["Roxy Square Jember", "Jember", "10:00", "21:00"],
  ["Royal Plaza Surabaya", "Surabaya", "10:00", "21:30"],
  ["Royal Residence Square", "Surabaya", "07:00", "21:30"],
  ["Rs. PHC Surabaya", "Surabaya", "06:00", "21:30"],
  ["Ruko 14 Februari Manado", "Manado", "08:00", "22:30"],
  ["Ruko 88 Berlian Tangerang", "Tangerang Kota", "00:30", "23:00"],
  ["Ruko A Yani Batang", "Batang", "07:00", "22:30"],
  ["Ruko A. Yani Makassar", "Makassar", "08:00", "22:30"],
  ["Ruko A. Yani Ungaran Semarang", "Semarang Kota", "07:00", "21:30"],
  ["Ruko AM Sangaji", "Jakarta Pusat", "06:00", "22:30"],
  ["Ruko Abdul Majid Jakarta Selatan", "Jakarta Selatan", "00:01", "23:19"],
  ["Ruko Abdullah Lubis Medan", "Medan", "00:01", "23:19"],
  ["Ruko Adampe Dolot Kotamobagu", "Kotamobagu", "00:01", "23:19"],
  ["Ruko Agung Sunter", "Jakarta Utara", "07:00", "22:30"],
  ["Ruko Agus Salim Wonosari", "Gunung Kidul", "00:01", "23:19"],
  ["Ruko Ahmad Karim Bukittinggi", "Bukittinggi", "07:00", "23:00"],
  ["Ruko Ahmad Muksin Tenggarong", "Kutai Kartanegara", "00:01", "23:19"],
  ["Ruko Ahmad Yani Balikpapan", "Balikpapan", "00:01", "23:19"],
  ["Ruko Ahmad Yani Banjarbaru", "Banjarbaru", "00:05", "23:15"],
  ["Ruko Ahmad Yani Banyuwangi", "Banyuwangi", "00:01", "23:19"],
  ["Ruko Ahmad Yani Cikampek", "Karawang", "00:01", "23:14"],
  ["Ruko Ahmad Yani Cilacap", "Cilacap", "08:00", "22:30"],
  ["Ruko Ahmad Yani Cilegon", "Cilegon", "00:01", "23:19"],
  ["Ruko Ahmad Yani Lampung", "Bandar Lampung", "00:05", "23:00"],
  ["Ruko Ahmad Yani Rantau Prapat Medan", "Labuhan Batu", "07:00", "22:30"],
  ["Ruko Alauddin", "Makassar", "00:30", "23:00"],
  ["Ruko Alaya Samarinda", "Samarinda", "00:01", "23:19"],
  ["Ruko Ambengan Surabaya", "Surabaya", "00:01", "23:19"],
  ["Ruko Andalas Gorontalo", "Gorontalo Kota", "07:00", "23:15"],
  ["Ruko Andi Djemma Palopo", "Palopo", "00:01", "23:19"],
  ["Ruko Anduonohu Kendari", "Kendari", "00:01", "23:19"],
  ["Ruko Antapani", "Bandung Kota", "00:01", "23:19"],
  ["Ruko Antasari Lampung", "Bandar Lampung", "07:30", "22:00"],
  ["Ruko Arau Padang", "Padang", "07:00", "22:30"],
  ["Ruko Arcamanik Bandung", "Bandung Kota", "00:01", "23:19"],
  ["Ruko Arcawinangun Purwokerto", "Banyumas", "00:30", "22:30"],
  ["Ruko Aria Putra", "Tangerang Selatan", "07:00", "22:15"],
  ["Ruko Arundina Cibubur", "Jakarta Timur", "07:00", "21:15"],
  ["Ruko Aryana Aquaplay Kab. Tangerang", "Tangerang Kabupaten", "07:00", "21:30"],
  ["Ruko Asiamegamas Medan", "Medan", "07:00", "23:19"],
  ["Ruko Astha Arcade Suvana Sutera", "Tangerang Kabupaten", "00:15", "23:05"],
  ["Ruko Avenue A-6 (MERR Surabaya)", "Surabaya", "00:01", "21:50"],
  ["Ruko Azores", "Tangerang Kabupaten", "07:00", "21:30"],
  ["Ruko Babakan Madang Bogor", "Bogor Kabupaten", "08:00", "21:15"],
  ["Ruko Babakan Tangerang", "Tangerang Kota", "07:00", "22:15"],
  ["Ruko Bahu Manado", "Manado", "08:00", "21:30"],
  ["Ruko Balaraja", "Tangerang Kota", "07:00", "23:15"],
  ["Ruko Baleendah Kab. Bandung", "Bandung Kabupaten", "00:01", "23:19"],
  ["Ruko Balikpapan Superblock", "Balikpapan", "08:00", "22:30"],
  ["Ruko Bandar Agung Lahat", "Lahat", "00:01", "23:19"],
  ["Ruko Bandar Jaya Lampung", "Lampung Tengah", "07:00", "22:30"],
  ["Ruko Bandara City Mall Tangerang", "Tangerang Kabupaten", "07:00", "22:15"],
  ["Ruko Bandara Mas", "Tangerang Kota", "07:00", "21:30"],
  ["Ruko Banjaran Bandung", "Bandung Kabupaten", "07:05", "23:19"],
  ["Ruko Banjarbaru Kalimantan Selatan", "Banjarbaru", "07:00", "23:00"],
  ["Ruko Bantar Gebang", "Bekasi Kota", "06:00", "22:45"],
  ["Ruko Banuhampu Bukittinggi", "Bukittinggi", "07:00", "23:00"],
  ["Ruko Banyumanik Semarang", "Semarang Kota", "00:01", "23:19"],
  ["Ruko Barcelona BSD", "Tangerang Selatan", "06:30", "21:30"],
  ["Ruko Basuki Rahmat Situbondo", "Situbondo", "00:01", "23:19"],
  ["Ruko Basuki Rahmat Tuban", "Tuban", "00:01", "23:19"],
  ["Ruko Batu Ampar Balikpapan", "Balikpapan", "00:30", "23:00"],
  ["Ruko Batu X Tanjung Pinang", "Tanjung Pinang", "00:01", "23:19"],
  ["Ruko Batubulan", "Denpasar", "07:00", "22:00"],
  ["Ruko Batulicin", "Tanah Bumbu", "00:05", "23:15"],
  ["Ruko Batununggal Bandung", "Bandung Kota", "00:01", "23:19"],
  ["Ruko Bau Massepe Pare Pare", "Parepare", "00:01", "23:19"],
  ["Ruko Bawakaraeng Makassar", "Makassar", "00:05", "23:15"],
  ["Ruko Bendungan Hilir (FCK)", "Jakarta Pusat", "00:01", "23:19"],
  ["Ruko Benowo Surabaya", "Surabaya", "00:01", "23:19"],
  ["Ruko Berastagi", "Karo", "07:00", "23:30"],
  ["Ruko Beringin Jambi", "Jambi", "00:01", "23:19"],
  ["Ruko Beringin Raya", "Tangerang Kota", "07:00", "21:30"],
  ["Ruko Betoambari Bau Bau", "Bau-Bau", "07:00", "23:10"],
  ["Ruko Bintara", "Bekasi Kabupaten", "07:00", "23:19"],
  ["Ruko Bizpark Tarumanagara Karawang", "Karawang", "00:30", "23:00"],
  ["Ruko Bojonegara Cilegon", "Cilegon", "07:00", "23:19"],
  ["Ruko Bojongsoang Bandung", "Bandung Kabupaten", "00:01", "23:19"],
  ["Ruko Bolsena", "Tangerang Kota", "07:00", "21:30"],
  ["Ruko Bosih Bekasi", "Bekasi Kabupaten", "00:01", "23:19"],
  ["Ruko Botanica Avenue II Tangerang Selatan", "Tangerang Selatan", "07:00", "21:30"],
  ["Ruko Boulevard Hijau Bekasi", "Bekasi Kota", "06:00", "23:15"],
  ["Ruko Boulevard Kelapa Gading", "Jakarta Utara", "00:01", "23:19"],
  ["Ruko Brayan Medan", "Medan", "07:00", "23:19"],
  ["Ruko Brigjen Hasan Basri Banjarmasin", "Banjarmasin", "00:01", "23:19"],
  ["Ruko Brigjend Katamso Medan", "Medan", "07:00", "22:30"],
  ["Ruko Buah Batu", "Bandung Kabupaten", "00:01", "23:19"],
  ["Ruko Bukit Barisan Pekanbaru", "Pekanbaru", "07:00", "23:19"],
  ["Ruko Bukit Dago", "Bogor Kabupaten", "07:00", "23:15"],
  ["Ruko Bukit Duri Tebet", "Jakarta Selatan", "06:00", "23:15"],
  ["Ruko Bukit Lama Palembang", "Palembang", "07:00", "22:00"],
  ["Ruko Bumi Tamanlarea Permai", "Makassar", "01:10", "23:15"],
  ["Ruko Bung Tomo Samarinda", "Samarinda", "00:01", "23:19"],
  ["Ruko Bungursari", "Purwakarta", "07:15", "22:30"],
  ["Ruko Bunyamin Purwokerto", "Banyumas", "07:00", "22:00"],
  ["Ruko By Pass Ngurah Rai", "Badung", "07:00", "21:30"],
  ["Ruko Caman Raya Bekasi", "Bekasi Kota", "00:01", "23:19"],
  ["Ruko Candrabaga Pd. Ungu", "Bekasi Kabupaten", "07:00", "22:30"],
  ["Ruko Canggu Raya Bali", "Badung", "00:15", "23:15"],
  ["Ruko Capital Point Majalengka", "Majalengka", "00:01", "23:19"],
  ["Ruko Carita Pangandaran", "Pangandaran", "07:00", "23:29"],
  ["Ruko Casavalli Bintaro", "Tangerang Selatan", "07:00", "23:05"],
  ["Ruko Ceger", "Tangerang Selatan", "07:00", "23:15"],
  ["Ruko Cempaka Putih", "Jakarta Pusat", "00:01", "22:45"],
  ["Ruko Cendana Spark Cikarang", "Bekasi Kabupaten", "08:00", "23:19"],
  ["Ruko Cendrawasih Makassar", "Makassar", "07:30", "23:00"],
  ["Ruko Chandra Teluk Betung", "Bandar Lampung", "07:30", "20:30"],
  ["Ruko Cianjur", "Cianjur", "08:00", "22:00"],
  ["Ruko Cibaduyut", "Bandung Kota", "00:01", "23:19"],
  ["Ruko Cibeber Cilegon", "Cilegon", "07:00", "23:00"],
  ["Ruko Cicadas Gunung Putri", "Bogor Kabupaten", "07:00", "21:00"],
  ["Ruko Cideng", "Jakarta Pusat", "07:00", "23:00"],
  ["Ruko Ciganjur Jagakarsa", "Jakarta Selatan", "00:01", "23:19"],
  ["Ruko Cikadut", "Bandung Kota", "00:01", "23:19"],
  ["Ruko Cikarang Baru", "Bekasi Kabupaten", "00:01", "23:19"],
  ["Ruko Cikarang Festival", "Bekasi Kota", "00:01", "23:19"],
  ["Ruko Cikarang Utara", "Bekasi Kabupaten", "06:00", "22:30"],
  ["Ruko Cilandak KKO", "Jakarta Selatan", "00:15", "22:30"],
  ["Ruko Cilebut", "Bogor Kabupaten", "07:00", "22:15"],
  ["Ruko Ciledug Mencong", "Tangerang Kota", "06:00", "23:00"],
  ["Ruko Cileungsi", "Bogor Kota", "07:00", "21:00"],
  ["Ruko Cimanggis Jawa Barat", "Depok", "07:00", "21:30"],
  ["Ruko Cimanuk Garut", "Garut", "00:01", "23:19"],
  ["Ruko Cimone Pantura Tangerang", "Tangerang Kota", "08:00", "21:30"],
  ["Ruko Cipadu", "Tangerang Kota", "00:01", "23:19"],
  ["Ruko Ciparay Kab. Bandung", "Bandung Kabupaten", "07:30", "23:00"],
  ["Ruko Cipayung", "Jakarta Timur", "00:01", "23:19"],
  ["Ruko Cipondoh", "Tangerang Kota", "07:00", "21:15"],
  ["Ruko Cipto Mangunkusumo Samarinda", "Samarinda", "00:01", "23:19"],
  ["Ruko Cirebon Superblock", "Cirebon Kota", "07:15", "21:00"],
  ["Ruko Ciruas Serang", "Serang Kabupaten", "07:01", "21:29"],
  ["Ruko Cisarua Puncak", "Bogor Kota", "09:00", "20:15"],
  ["Ruko Cisoka Tangerang", "Tangerang Kabupaten", "07:00", "22:15"],
  ["Ruko Citayam Centre", "Depok", "08:00", "22:00"],
  ["Ruko Citra 6", "Jakarta Barat", "07:00", "21:00"],
  ["Ruko Citra 7", "Jakarta Barat", "07:00", "22:30"],
  ["Ruko Citra Garden Bintaro", "Tangerang Selatan", "07:00", "21:30"],
  ["Ruko Citra Harmoni Sidoarjo", "Sidoarjo", "00:01", "23:19"],
  ["Ruko Citra Indah Square Jonggol", "Bogor Kabupaten", "07:00", "21:30"],
  ["Ruko Citra Raya Cikupa", "Tangerang Kabupaten", "07:00", "23:19"],
  ["Ruko Citraland Celebes Makassar", "Makassar", "07:30", "22:30"],
  ["Ruko Citraland Puri Serang", "Serang Kota", "07:00", "21:30"],
  ["Ruko Citraland Tegal", "Tegal Kota", "07:00", "23:00"],
  ["Ruko Cleon Park Cakung", "Jakarta Timur", "07:00", "21:05"],
  ["Ruko Cokroaminoto Madiun", "Madiun Kota", "00:01", "23:19"],
  ["Ruko Colombo Yogyakarta", "Yogyakarta", "00:01", "23:19"],
  ["Ruko Commpark Kota Wisata", "Bogor Kabupaten", "07:00", "21:30"],
  ["Ruko Condet Jakarta Timur", "Jakarta Timur", "00:01", "23:19"],
  ["Ruko Cordoba Green Lake City", "Tangerang Kota", "07:00", "21:00"],
  ["Ruko Curug Tangerang", "Tangerang Kabupaten", "07:00", "21:30"],
  ["Ruko DI Panjaitan Indramayu", "Indramayu", "00:01", "23:19"],
  ["Ruko DI Panjaitan Palembang", "Palembang", "00:01", "23:10"],
  ["Ruko Daan Mogot", "Tangerang Kota", "07:00", "23:00"],
  ["Ruko Daeng Tata Raya Makassar", "Makassar", "00:01", "23:19"],
  ["Ruko Danau Sunter Utara", "Jakarta Utara", "07:00", "22:30"],
  ["Ruko Deli Tua Kab Deli Serdang", "Deli Serdang", "07:00", "23:15"],
  ["Ruko Delta Sari Indah Sidoarjo", "Sidoarjo", "00:01", "23:19"],
  ["Ruko Deltamas", "Bekasi Kabupaten", "06:00", "20:30"],
  ["Ruko Demang Palembang", "Palembang", "07:00", "23:15"],
  ["Ruko Dersalam Square Jend. Sudirman Kudus", "Kudus", "00:01", "23:19"],
  ["Ruko Desa Harapan Mandau Duri", "Bengkalis", "07:00", "23:00"],
  ["Ruko Devant Cibubur", "Bogor Kabupaten", "07:00", "21:30"],
  ["Ruko Dewi Sartika", "Jakarta Timur", "07:00", "21:20"],
  ["Ruko Dewi Sri", "Badung", "00:01", "23:19"],
  ["Ruko Dharmahusada Surabaya", "Surabaya", "00:01", "23:19"],
  ["Ruko Diponegoro Pekalongan", "Pekalongan Kota", "07:00", "23:19"],
  ["Ruko Dr M Hatta Baturaja", "Ogan Komering Ulu", "00:01", "23:19"],
  ["Ruko Dr Mansyur Medan", "Medan", "07:00", "23:15"],
  ["Ruko Dr Muwardi Cianjur", "Cianjur", "08:00", "22:30"],
  ["Ruko Dr Ratna Bekasi", "Bekasi Kota", "00:05", "23:15"],
  ["Ruko Driyorejo Kota Baru S03 - 018 & 019", "Gresik", "00:01", "23:19"],
  ["Ruko Dukuh Zamrud", "Bekasi Kota", "06:00", "22:30"],
  ["Ruko Duta Mas Jelambar", "Jakarta Barat", "00:01", "23:19"],
  ["Ruko Edi Sabara Kendari", "Kendari", "00:01", "23:19"],
  ["Ruko Elang Laut", "Jakarta Utara", "06:00", "22:00"],
  ["Ruko G Walk", "Surabaya", "00:01", "23:19"],
  ["Ruko Gading Terrace Bekasi", "Bekasi Kota", "07:00", "01:30"],
  ["Ruko Gading Tutuka Soreang", "Bandung Kabupaten", "06:00", "23:19"],
  ["Ruko Gadog Ciawi", "Bogor Kabupaten", "07:00", "20:30"],
  ["Ruko Gajah Mada Jember", "Jember", "07:00", "22:30"],
  ["Ruko Gajah Mada Mojokerto", "Mojokerto Kota", "00:15", "23:15"],
  ["Ruko Gajah Mada Padang", "Padang", "07:00", "22:30"],
  ["Ruko Gajah Mada Pontianak", "Pontianak Kota", "00:01", "23:19"],
  ["Ruko Gajah Mada Semarang", "Semarang Kota", "00:01", "23:19"],
  ["Ruko Gajah Mada Tarakan", "Tarakan", "00:01", "23:19"],
  ["Ruko Gandul", "Depok", "00:01", "23:19"],
  ["Ruko Garuda Mas Solo", "Surakarta (Solo)", "00:01", "23:19"],
  ["Ruko Gatot Subroto Bali", "Denpasar", "07:15", "22:30"],
  ["Ruko Gatot Subroto Banjarmasin", "Banjarmasin", "00:01", "23:15"],
  ["Ruko Gatot Subroto Kudus", "Kudus", "07:00", "22:00"],
  ["Ruko Gayungsari Surabaya", "Surabaya", "00:01", "23:19"],
  ["Ruko Gedong Panjang Jakarta Utara", "Jakarta Utara", "00:01", "23:19"],
  ["Ruko Gentan Sukoharjo", "Surakarta (Solo)", "00:01", "23:19"],
  ["Ruko Genteng Banyuwangi", "Banyuwangi", "08:05", "21:30"],
  ["Ruko Gianyar Bali", "Gianyar", "07:00", "21:30"],
  ["Ruko Glugur Darat - UMSU", "Medan", "07:00", "22:30"],
  ["Ruko Gobah Pekanbaru", "Pekanbaru", "07:00", "23:19"],
  ["Ruko Graha Raya", "Tangerang Selatan", "06:30", "21:30"],
  ["Ruko Graha Siliwangi Sukabumi", "Sukabumi Kabupaten", "07:00", "22:15"],
  ["Ruko Grand Galaxy City Bekasi", "Bekasi Kota", "07:00", "22:30"],
  ["Ruko Grand Kota Bintang", "Bekasi Kabupaten", "00:05", "23:15"],
  ["Ruko Grand Wisata Bekasi", "Bekasi Kota", "06:00", "23:15"],
  ["Ruko Green Lake Sunter", "Jakarta Utara", "07:00", "21:30"],
  ["Ruko Green Market Jababeka", "Bekasi Kabupaten", "00:01", "23:19"],
  ["Ruko Greenland Batam Center", "Batam", "07:50", "22:30"],
  ["Ruko Greenville", "Jakarta Barat", "07:00", "23:00"],
  ["Ruko Gresik Kota Baru", "Gresik", "00:01", "23:19"],
  ["Ruko Gunung Putri", "Bogor Kabupaten", "07:00", "21:30"],
  ["Ruko H Nawi", "Jakarta Selatan", "07:00", "21:20"],
  ["Ruko HR Muhammad Surabaya", "Surabaya", "00:01", "23:19"],
  ["Ruko Haji Lebar", "Jakarta Barat", "07:00", "21:30"],
  ["Ruko Hang Tuah Ujung", "Pekanbaru", "07:00", "23:19"],
  ["Ruko Hankam Jatiwarna", "Bekasi Kota", "07:00", "22:30"],
  ["Ruko Harapan Indah", "Bekasi Kota", "00:01", "23:19"],
  ["Ruko Harapan Kita Karawaci Tangerang", "Tangerang Kota", "07:00", "22:00"],
  ["Ruko Harlin Solo", "Surakarta (Solo)", "07:00", "21:15"],
  ["Ruko Harmoni City Center", "Sidoarjo", "00:01", "23:19"],
  ["Ruko Hasan", "Jakarta Timur", "07:00", "23:05"],
  ["Ruko Hasyim Ashari Tangerang", "Tangerang Kota", "07:00", "22:30"],
  ["Ruko Hayam Wuruk Kediri", "Kediri Kota", "06:00", "23:19"],
  ["Ruko Helvetia Medan", "Medan", "07:00", "23:15"],
  ["Ruko Hoegeng Banjar", "Banjar Kota", "07:15", "23:00"],
  ["Ruko Hos Cokroaminoto Kisaran", "Asahan", "00:01", "23:19"],
  ["Ruko IBC Garut", "Garut", "08:00", "21:30"],
  ["Ruko Imam Bonjol Kisaran", "Asahan", "07:00", "22:30"],
  ["Ruko Imam Bonjol Tangerang", "Tangerang Kota", "00:01", "23:19"],
  ["Ruko Indralaya Sumatera Selatan", "Ogan Ilir", "08:15", "23:19"],
  ["Ruko Industri Raya Jakarta Pusat", "Jakarta Pusat", "07:00", "23:00"],
  ["Ruko Inspeksi Kalimalang", "Bekasi Kabupaten", "00:01", "23:19"],
  ["Ruko Ion Martasasmita Pamanukan", "Subang", "07:00", "23:00"],
  ["Ruko Ir H Juanda Samarinda", "Samarinda", "00:01", "23:19"],
  ["Ruko Ir. H. Juanda 3 Jakarta", "Jakarta Pusat", "07:00", "22:20"],
  ["Ruko Iskandar Muda Medan", "Medan", "00:01", "23:19"],
  ["Ruko Iskandar Muda Surabaya", "Surabaya", "06:00", "21:15"],
  ["Ruko JCity Square", "Medan", "00:01", "23:19"],
  ["Ruko JL. Merdeka Bandung (ALVA)", "Bandung Kota", "08:00", "19:15"],
  ["Ruko Jalan Bek. Murad", "Jakarta Selatan", "07:00", "21:30"],
  ["Ruko Jalan Bugis Jakarta Utara", "Jakarta Utara", "00:15", "23:10"],
  ["Ruko Jalan Jeruk Jagakarsa", "Jakarta Selatan", "00:01", "23:19"],
  ["Ruko Jalan Karya", "Medan", "07:00", "23:15"],
  ["Ruko Jalan Setia Budi", "Bandung Kabupaten", "07:15", "23:00"],
  ["Ruko Jalan Seturan", "Yogyakarta", "00:01", "23:19"],
  ["Ruko Jalan Soekarno Hatta", "Malang Kabupaten", "00:01", "23:19"],
  ["Ruko Jambore Cibubur", "Jakarta Timur", "06:00", "23:00"],
  ["Ruko Jamin Ginting Medan", "Medan", "07:00", "23:19"],
  ["Ruko Jatiasih", "Bekasi Kota", "00:01", "23:19"],
  ["Ruko Jatimakmur", "Bekasi Kota", "07:00", "23:00"],
  ["Ruko Jatinangor", "Sumedang", "00:01", "23:19"],
  ["Ruko Jatirasa Jatiasih", "Bekasi Kota", "00:01", "23:19"],
  ["Ruko Jatisampurna Bekasi", "Bekasi Kota", "00:10", "23:15"],
  ["Ruko Jatiuwung Tangerang (FCK)", "Tangerang Kota", "08:00", "23:00"],
  ["Ruko Jatiwaringin", "Bekasi Kota", "00:01", "23:19"],
  ["Ruko Jelambar Baru Jakarta Barat", "Jakarta Barat", "07:00", "22:30"],
  ["Ruko Jend A Yani Bontang", "Bontang", "08:30", "22:00"],
  ["Ruko Jend. A Yani Brebes", "Brebes", "07:00", "22:00"],
  ["Ruko Jend. Sudirman Muara Enim", "Muara Enim", "00:01", "23:19"],
  ["Ruko Jend. Sudirman Palembang", "Palembang", "00:01", "22:55"],
  ["Ruko Jend. Sudirman Purwokerto", "Banyumas", "00:30", "23:00"],
  ["Ruko Jenderal Ahmad Yani Bone", "Bone", "00:01", "23:19"],
  ["Ruko Jenderal Ahmad Yani Karawang", "Karawang", "00:30", "23:00"],
  ["Ruko Jenderal Ahmad Yani Pandeglang", "Pandeglang", "07:00", "23:19"],
  ["Ruko Jenderal Sudirman Balikpapan", "Balikpapan", "00:15", "22:45"],
  ["Ruko Jenderal Sudirman Bontang", "Bontang", "00:01", "23:19"],
  ["Ruko Jenderal Sudirman Mamuju", "Mamuju", "00:01", "23:19"],
  ["Ruko Jendral Sudirman Maros", "Maros", "07:30", "23:00"],
  ["Ruko Jendral Sudirman Purbalingga", "Purbalingga", "07:00", "22:00"],
  ["Ruko Jl Denai Medan", "Medan", "00:01", "23:19"],
  ["Ruko Jl Jakarta Samarinda", "Samarinda", "00:15", "23:10"],
  ["Ruko Jl Palagan Yogyakarta", "Sleman", "06:00", "22:15"],
  ["Ruko Jl Poros Maros Makassar", "Maros", "00:01", "23:19"],
  ["Ruko Jl. Ahmad Yani Kesawan II Medan", "Medan", "00:01", "23:19"],
  ["Ruko Jl. Gereja Pematang Siantar", "Pematang Siantar", "07:00", "23:15"],
  ["Ruko Jl. Kemang Selatan", "Jakarta Selatan", "09:00", "22:30"],
  ["Ruko Jl. Krakatau Medan", "Medan", "00:30", "23:15"],
  ["Ruko Jl. Lahalede Pare Pare", "Parepare", "07:00", "23:15"],
  ["Ruko Jl. MT Haryono Balikpapan", "Balikpapan", "00:30", "23:15"],
  ["Ruko Jl. Riau", "Pekanbaru", "07:00", "23:19"],
  ["Ruko Jl. Sutarto (RSUD Moewardi)", "Surakarta (Solo)", "00:01", "23:19"],
  ["Ruko Joglo", "Jakarta Barat", "00:01", "23:19"],
  ["Ruko Johar Baru", "Jakarta Pusat", "00:01", "23:19"],
  ["Ruko Jombang Raya", "Tangerang Kota", "00:01", "23:19"],
  ["Ruko Juanda Cikampek", "Karawang", "00:01", "23:19"],
  ["Ruko Juanda Ciputat", "Tangerang Selatan", "00:01", "23:19"],
  ["Ruko KGV 3 Karawang", "Karawang", "00:01", "23:19"],
  ["Ruko KH Hasyim Ashari Jakarta", "Jakarta Pusat", "00:01", "23:19"],
  ["Ruko KH Wahid Hasyim Cirebon", "Cirebon Kabupaten", "00:30", "22:30"],
  ["Ruko KM 12 Sukarami Palembang", "Palembang", "00:20", "22:30"],
  ["Ruko KS Tubun Jakarta Barat", "Jakarta Barat", "00:10", "23:15"],
  ["Ruko Kadu Jaya Tangerang", "Tangerang Kabupaten", "07:00", "21:30"],
  ["Ruko Kaliabang", "Bekasi Kota", "07:00", "22:30"],
  ["Ruko Kalisari", "Jakarta Timur", "00:01", "23:19"],
  ["Ruko Kaliurang KM6 Atas", "Yogyakarta", "00:01", "23:19"],
  ["Ruko Kaloka Patimura Salatiga", "Salatiga", "07:00", "23:00"],
  ["Ruko Kapten A Rivai Palembang", "Palembang", "00:01", "23:19"],
  ["Ruko Kapten Muslim", "Medan", "07:00", "23:15"],
  ["Ruko Karang Satria Bekasi", "Bekasi Kabupaten", "00:01", "23:19"],
  ["Ruko Karang Tengah", "Tangerang Kota", "07:00", "22:30"],
  ["Ruko Karang Tengah Lebak Bulus", "Jakarta Selatan", "07:00", "23:00"],
  ["Ruko Karanganyar", "Karanganyar", "00:01", "23:19"],
  ["Ruko Karangasih (Pilar) Cikarang Utara", "Bekasi Kabupaten", "06:00", "22:00"],
  ["Ruko Kartini Depok", "Depok", "00:01", "23:19"],
  ["Ruko Kartini Rembang", "Rembang", "00:01", "23:00"],
  ["Ruko Kartini Salatiga", "Salatiga", "07:00", "23:19"],
  ["Ruko Katapang Soreang", "Bandung Kabupaten", "07:00", "23:15"],
  ["Ruko Kawi", "Malang Kota", "00:01", "23:19"],
  ["Ruko Kayu Agung", "Ogan Komering Ilir", "06:15", "22:45"],
  ["Ruko Kebagusan Jakarta Selatan", "Jakarta Selatan", "06:30", "23:00"],
  ["Ruko Kebantenan", "Jakarta Utara", "07:00", "23:15"],
  ["Ruko Kedungmundu Semarang", "Semarang Kota", "07:00", "23:00"],
  ["Ruko Kejayaan Depok", "Depok", "00:01", "23:19"],
  ["Ruko Kelapa Dua Cilincing", "Jakarta Utara", "07:00", "23:19"],
  ["Ruko Kelapa Dua Tangerang", "Tangerang Kota", "07:00", "23:15"],
  ["Ruko Kelapa Dua Wetan", "Jakarta Timur", "00:05", "23:15"],
  ["Ruko Kelapa Gading Boulevard Timur", "Jakarta Utara", "06:00", "22:30"],
  ["Ruko Kemang Pratama Bekasi", "Bekasi Kota", "07:00", "22:30"],
  ["Ruko Kenten Palembang", "Palembang", "06:00", "22:30"],
  ["Ruko Kertapati Palembang", "Palembang", "00:01", "23:19"],
  ["Ruko Ketintang Surabaya", "Surabaya", "00:01", "23:19"],
  ["Ruko Klari Karawang", "Karawang", "00:01", "23:19"],
  ["Ruko Kol. Sugiono Wates", "Kulon Progo", "00:01", "23:19"],
  ["Ruko Komplek OCBC Medan", "Medan", "00:01", "23:19"],
  ["Ruko Kondangjaya Karawang", "Karawang", "06:59", "23:00"],
  ["Ruko Kopo Bihbul", "Bandung Kabupaten", "00:01", "23:19"],
  ["Ruko Kosambi Karawang", "Karawang", "00:01", "23:19"],
  ["Ruko Kota Baru Parahyangan Bandung", "Bandung Barat", "06:00", "23:15"],
  ["Ruko Kota Ciledug Cirebon", "Cirebon Kabupaten", "07:00", "22:30"],
  ["Ruko Kota Wisata", "Bogor Kabupaten", "07:00", "21:30"],
  ["Ruko Kramat Jaya Koja", "Jakarta Utara", "00:01", "23:19"],
  ["Ruko Kramat Sentiong Jakarta", "Jakarta Pusat", "00:01", "23:19"],
  ["Ruko Kranggan", "Bekasi Kabupaten", "07:00", "22:18"],
  ["Ruko Krendang", "Jakarta Barat", "00:01", "23:19"],
  ["Ruko Kuta Jaya Kab. Tangerang", "Tangerang Kabupaten", "00:01", "23:19"],
  ["Ruko Labuan Pandeglang", "Pandeglang", "07:00", "21:30"],
  ["Ruko Lagoa", "Jakarta Utara", "07:00", "23:19"],
  ["Ruko Lamongrejo Lamongan", "Lamongan", "00:01", "23:19"],
  ["Ruko Landak Makassar", "Makassar", "08:00", "22:30"],
  ["Ruko Larangan Kreo Selatan", "Tangerang Kota", "00:30", "23:00"],
  ["Ruko Lebak Bulus", "Jakarta Selatan", "00:01", "23:19"],
  ["Ruko Legenda Wisata", "Bogor Kabupaten", "07:00", "21:00"],
  ["Ruko Lemabang Palembang", "Palembang", "07:15", "22:00"],
  ["Ruko Lembang Bandung Barat", "Bandung Barat", "07:30", "22:00"],
  ["Ruko Letjend Sutoyo Surakarta", "Surakarta (Solo)", "07:00", "21:30"],
  ["Ruko Lhokseumawe Aceh", "Lhokseumawe", "08:00", "22:30"],
  ["Ruko Limo Cinere", "Depok", "07:00", "21:30"],
  ["Ruko Lubang Buaya", "Jakarta Timur", "06:00", "23:19"],
  ["Ruko Lubuklinggau Sumatera Selatan", "Lubuk Linggau", "00:01", "23:19"],
  ["Ruko M Yamin Samarinda", "Samarinda", "00:01", "23:19"],
  ["Ruko M. Yamin Medan", "Medan", "07:00", "23:15"],
  ["Ruko MH Thamrin Tangerang", "Tangerang Kota", "07:00", "23:19"],
  ["Ruko MH Thamrin Tebing Tinggi Medan", "Tebing Tinggi", "07:00", "23:19"],
  ["Ruko MOI", "Jakarta Utara", "07:00", "20:30"],
  ["Ruko MT Haryono Balikpapan 2", "Balikpapan", "08:00", "23:00"],
  ["Ruko MT Haryono Bengkulu", "Bengkulu", "00:01", "23:19"],
  ["Ruko MT Haryono Kendari", "Kendari", "00:01", "23:19"],
  ["Ruko Madison Grande", "Tangerang Kabupaten", "07:00", "21:30"],
  ["Ruko Maggiore Gading Serpong", "Tangerang Kabupaten", "00:01", "23:19"],
  ["Ruko Majalaya Kab. Bandung", "Bandung Kabupaten", "07:00", "23:29"],
  ["Ruko Malaka Sari", "Jakarta Timur", "07:00", "21:30"],
  ["Ruko Mall Cikampek", "Karawang", "08:00", "23:05"],
  ["Ruko Mampang Business Park", "Jakarta Selatan", "07:00", "21:30"],
  ["Ruko Mandala Tomang", "Jakarta Barat", "07:00", "22:30"],
  ["Ruko Manennungeng Palopo", "Palopo", "08:30", "22:00"],
  ["Ruko Mangga Berau Kalimantan Timur", "Berau", "08:00", "01:15"],
  ["Ruko Mangga Besar", "Jakarta Barat", "07:00", "23:15"],
  ["Ruko Manggar Balikpapan", "Balikpapan", "08:00", "22:30"],
  ["Ruko Mangunjaya Tambun", "Bekasi Kota", "08:00", "22:30"],
  ["Ruko Manukan Surabaya", "Surabaya", "00:01", "23:19"],
  ["Ruko Manyar Surabaya", "Surabaya", "00:01", "23:19"],
  ["Ruko Mardani Jakarta Pusat", "Jakarta Pusat", "00:01", "23:19"],
  ["Ruko Marelan", "Medan", "07:00", "23:15"],
  ["Ruko Margacinta", "Bandung Kota", "00:01", "23:19"],
  ["Ruko Margasatwa Jakarta Selatan", "Jakarta Selatan", "07:00", "23:00"],
  ["Ruko Martadinata Tasikmalaya", "Tasikmalaya Kabupaten", "07:20", "22:55"],
  ["Ruko Matraman Jakarta Timur", "Jakarta Timur", "00:15", "23:00"],
  ["Ruko Mayang Mangurai", "Jambi", "00:01", "23:19"],
  ["Ruko Megaland Pematang Siantar", "Pematang Siantar", "07:00", "23:19"],
  ["Ruko Mekarsari", "Depok", "07:00", "21:30"],
  ["Ruko Mekarsari Balikpapan", "Balikpapan", "00:01", "23:19"],
  ["Ruko Melody Gading Serpong", "Tangerang Kabupaten", "06:30", "21:20"],
  ["Ruko Menjangan", "Tangerang Selatan", "00:01", "23:19"],
  ["Ruko Menteng Wadas Timur", "Jakarta Selatan", "06:00", "23:20"],
  ["Ruko Merak Samarinda", "Samarinda", "00:01", "23:19"],
  ["Ruko Merci Medan", "Deli Serdang", "07:00", "22:30"],
  ["Ruko Meruya Selatan Jakarta", "Jakarta Barat", "07:00", "21:30"],
  ["Ruko Meruya Utara Jakarta Barat", "Jakarta Barat", "07:00", "21:30"],
  ["Ruko Metland Cakung", "Jakarta Timur", "07:00", "23:19"],
  ["Ruko Metland Cibitung", "Bekasi Kabupaten", "07:15", "21:30"],
  ["Ruko Metro Pondok Indah", "Jakarta Selatan", "07:00", "21:00"],
  ["Ruko Modern Industrial Estate Cikande", "Serang Kabupaten", "07:00", "21:30"],
  ["Ruko Moh Toha Tangerang", "Tangerang Kota", "08:00", "20:30"],
  ["Ruko Mojosongo Boyolali", "Boyolali", "00:01", "23:19"],
  ["Ruko Monginsidi Makassar", "Makassar", "00:01", "23:19"],
  ["Ruko Muara Karang", "Jakarta Utara", "00:01", "23:19"],
  ["Ruko Muara Rapak Balikpapan", "Balikpapan", "00:01", "23:19"],
  ["Ruko Mulawarman Balikpapan", "Balikpapan", "08:00", "22:30"],
  ["Ruko Mulawarman Tarakan", "Tarakan", "00:01", "23:19"],
  ["Ruko Multatuli Rangkasbitung", "Lebak", "07:00", "21:30"],
  ["Ruko Mulyosari Surabaya", "Surabaya", "06:00", "22:00"],
  ["Ruko Muncang Jakarta Utara", "Jakarta Utara", "00:01", "23:19"],
  ["Ruko Muntilan Magelang", "Magelang Kabupaten", "06:00", "23:00"],
  ["Ruko Murhum Bau Bau", "Bau-Bau", "07:00", "23:19"],
  ["Ruko Mutiara Gading Timur", "Bekasi Kota", "08:00", "21:30"],
  ["Ruko Nagoya Hill Batam", "Batam", "08:00", "22:00"],
  ["Ruko Nambo Jaya Tangerang", "Tangerang Kota", "00:30", "22:45"],
  ["Ruko Ngagel", "Surabaya", "00:01", "22:45"],
  ["Ruko Ngaliyan", "Semarang Kota", "00:01", "23:19"],
  ["Ruko Nusantara Depok", "Depok", "00:01", "23:19"],
  ["Ruko Nyak Makam Aceh", "Aceh Besar", "08:00", "22:30"],
  ["Ruko Opi Raya Sumatera Selatan", "Palembang", "08:00", "22:30"],
  ["Ruko Osaka PIK 2", "Tangerang Kabupaten", "07:00", "22:00"],
  ["Ruko Otista", "Jakarta Timur", "07:00", "22:15"],
  ["Ruko Otista Subang", "Subang", "07:00", "22:45"],
  ["Ruko Otista Sukagalih Garut", "Garut", "00:01", "23:19"],
  ["Ruko Otista Tangerang", "Tangerang Kota", "07:00", "23:00"],
  ["Ruko PIK", "Jakarta Utara", "07:00", "20:30"],
  ["Ruko PM Noor Samarinda", "Samarinda", "00:01", "23:19"],
  ["Ruko Paccerakkang Makassar", "Makassar", "00:01", "23:19"],
  ["Ruko Pacur Batu Medan", "Deli Serdang", "07:00", "22:30"],
  ["Ruko Padalarang Kab. Bandung", "Bandung Kota", "00:01", "23:19"],
  ["Ruko Padang Luwih Bali", "Badung", "07:15", "22:00"],
  ["Ruko Padasuka Cimahi", "Cimahi", "00:01", "23:19"],
  ["Ruko Padat Karya Prabumulih", "Prabumulih", "00:01", "23:19"],
  ["Ruko Pademangan Jakarta Utara", "Jakarta Utara", "07:00", "21:30"],
  ["Ruko Pahlawan Bogor", "Bogor Kota", "07:00", "21:30"],
  ["Ruko Pahlawan Bulak Kapal", "Bekasi Kota", "00:01", "23:19"],
  ["Ruko Pahlawan Citereup", "Bogor Kabupaten", "07:00", "23:00"],
  ["Ruko Pahlawan Revolusi Jakarta Timur", "Jakarta Timur", "00:10", "23:05"],
  ["Ruko Pakansari Bogor", "Bogor Kabupaten", "07:00", "23:00"],
  ["Ruko Palem Semi Karawaci", "Tangerang Kota", "07:00", "23:19"],
  ["Ruko Palembang Trade Center", "Palembang", "06:15", "22:00"],
  ["Ruko Pallangga Gowa", "Gowa", "08:30", "23:00"],
  ["Ruko Palm Spring Batam", "Batam", "00:01", "23:19"],
  ["Ruko Panam Pekanbaru", "Pekanbaru", "00:01", "23:19"],
  ["Ruko Pandu Raya Bogor", "Bogor Kota", "07:00", "21:00"],
  ["Ruko Pangeran Hidayatullah Banjarmasin", "Banjarmasin", "00:01", "23:15"],
  ["Ruko Pangeran Jayakarta", "Jakarta Pusat", "06:00", "23:19"],
  ["Ruko Pangkep Sulawesi Selatan", "Pangkajene Kepulauan", "07:30", "23:00"],
  ["Ruko Panglima Polem Aceh", "Banda Aceh", "08:00", "22:45"],
  ["Ruko Panglima Sudirman Lumajang", "Lumajang", "00:01", "23:19"],
  ["Ruko Pantura", "Tangerang Kabupaten", "00:01", "23:19"],
  ["Ruko Papandayan Garut", "Garut", "00:01", "23:19"],
  ["Ruko Paramount Petals", "Tangerang Kabupaten", "07:00", "21:30"],
  ["Ruko Pare Kediri", "Kediri Kota", "00:01", "23:19"],
  ["Ruko Parung", "Bogor Kota", "07:00", "23:19"],
  ["Ruko Pasar Kemis Tangerang", "Tangerang Kabupaten", "00:01", "23:19"],
  ["Ruko Pasar Rebo", "Jakarta Timur", "00:01", "23:19"],
  ["Ruko Pasar Segar", "Balikpapan", "08:00", "22:30"],
  ["Ruko Pasirkuda Ciomas", "Bogor Kabupaten", "07:00", "21:30"],
  ["Ruko Paskal", "Bandung Kota", "07:00", "22:15"],
  ["Ruko Patriot Bekasi", "Bekasi Kota", "00:01", "23:00"],
  ["Ruko Peak Avenue Karawaci", "Tangerang Kota", "07:00", "22:30"],
  ["Ruko Pecenongan Jakarta Pusat", "Jakarta Pusat", "00:01", "23:19"],
  ["Ruko Pejaten Raya", "Jakarta Selatan", "00:01", "23:19"],
  ["Ruko Pejuangan Kebon Jeruk", "Jakarta Barat", "00:01", "23:15"],
  ["Ruko Pekayon Bekasi", "Bekasi Kota", "08:00", "01:30"],
  ["Ruko Pematang Siantar", "Pematang Siantar", "00:01", "23:19"],
  ["Ruko Pemda Tigaraksa", "Tangerang Kabupaten", "07:00", "23:00"],
  ["Ruko Pemuda Klaten", "Klaten", "00:01", "23:19"],
  ["Ruko Pemuda Mojosari", "Mojokerto Kabupaten", "00:30", "23:00"],
  ["Ruko Penggilingan Jakarta Timur", "Jakarta Timur", "00:01", "23:29"],
  ["Ruko Perintis Makassar", "Makassar", "07:30", "23:00"],
  ["Ruko Perjuangan Cirebon", "Cirebon Kabupaten", "00:01", "22:35"],
  ["Ruko Persahabatan Jakarta Timur", "Jakarta Timur", "00:01", "23:19"],
  ["Ruko Perumahan Jatijajar Depok", "Depok", "00:01", "23:15"],
  ["Ruko Perumnas 3 Bekasi", "Bekasi Kota", "08:00", "22:30"],
  ["Ruko Pesanggrahan", "Jakarta Barat", "07:00", "21:30"],
  ["Ruko Petukangan", "Jakarta Selatan", "07:00", "21:30"],
  ["Ruko Pinrang Sulawesi Selatan", "Pinrang", "07:00", "23:00"],
  ["Ruko Pisangan", "Jakarta Timur", "07:00", "23:19"],
  ["Ruko Plaju", "Palembang", "07:00", "22:30"],
  ["Ruko Podomoro Tenjo", "Bogor Kabupaten", "07:00", "21:30"],
  ["Ruko Pondok Bambu (FCK)", "Jakarta Timur", "00:01", "23:19"],
  ["Ruko Pondok Benda Tangerang", "Tangerang Selatan", "07:00", "21:00"],
  ["Ruko Pondok Betung", "Tangerang Kota", "07:00", "21:10"],
  ["Ruko Pondok Cabe Tangerang", "Tangerang Selatan", "00:01", "23:19"],
  ["Ruko Pondok Cina Depok", "Depok", "00:01", "23:19"],
  ["Ruko Pondok Duta Depok", "Depok", "07:00", "21:30"],
  ["Ruko Pondok Jagung Timur", "Tangerang Kota", "07:00", "23:19"],
  ["Ruko Pondok Kelapa", "Jakarta Timur", "07:00", "21:30"],
  ["Ruko Pondok Rajeg", "Bogor Kota", "07:00", "21:00"],
  ["Ruko Pondokjati Sidoarjo", "Sidoarjo", "00:01", "23:19"],
  ["Ruko Poris", "Tangerang Kota", "07:00", "22:30"],
  ["Ruko Prawirotaman Yogyakarta", "Yogyakarta", "00:01", "23:19"],
  ["Ruko Pringsewu Lampung", "Pringsewu", "00:15", "23:15"],
  ["Ruko Pulogadung Trade Center (PTC)", "Jakarta Timur", "07:00", "21:00"],
  ["Ruko Puri Beta", "Tangerang Kota", "07:00", "23:00"],
  ["Ruko Puri Utama Cipondoh", "Tangerang Kota", "07:00", "21:30"],
  ["Ruko Puspitek Tangerang", "Tangerang Selatan", "00:01", "23:19"],
  ["Ruko Pusri Palembang", "Palembang", "07:20", "22:30"],
  ["Ruko RA Kartini Bekasi", "Bekasi Kota", "07:00", "23:00"],
  ["Ruko RS Fatmawati", "Jakarta Selatan", "00:01", "23:19"],
  ["Ruko Rabam Kendari", "Kendari", "07:15", "23:15"],
  ["Ruko Raden Fatah", "Tangerang Kota", "06:15", "23:00"],
  ["Ruko Raden Sanim Depok", "Depok", "00:01", "23:19"],
  ["Ruko Radio Dalam (FCK)", "Jakarta Selatan", "07:45", "23:10"],
  ["Ruko Rajeg Kab. Tangerang", "Tangerang Kabupaten", "00:15", "23:00"],
  ["Ruko Rancaekek", "Bandung Kabupaten", "08:00", "23:00"],
  ["Ruko Rancamaya", "Bogor Kabupaten", "07:30", "22:15"],
  ["Ruko Rapoccini", "Makassar", "00:01", "23:19"],
  ["Ruko Rawamangun (Jl. Paus)", "Jakarta Timur", "01:00", "23:19"],
  ["Ruko Raya Cilegon Drangong Serang", "Serang Kota", "00:01", "23:19"],
  ["Ruko Raya Industri Cikarang", "Bekasi Kabupaten", "00:01", "23:19"],
  ["Ruko Raya Panembahan Cirebon", "Cirebon Kabupaten", "01:00", "23:19"],
  ["Ruko Raya Ragunan", "Jakarta Selatan", "00:01", "22:50"],
  ["Ruko Raya Serpong Tangerang", "Tangerang Kota", "06:00", "23:15"],
  ["Ruko Riau Bandung", "Bandung Kota", "00:01", "23:19"],
  ["Ruko Rogojampi Banyuwangi", "Banyuwangi", "07:30", "21:10"],
  ["Ruko Rolling Hills Makassar", "Makassar", "00:01", "23:19"],
  ["Ruko Royal Living Tangerang", "Tangerang Kabupaten", "00:01", "23:15"],
  ["Ruko Ruhui Rahayu Balikpapan", "Balikpapan", "08:00", "22:30"],
  ["Ruko Rungkut Madya Surabaya", "Surabaya", "00:01", "23:19"],
  ["Ruko S Parman Bengkulu", "Bengkulu", "00:01", "23:19"],
  ["Ruko S Parman Cilacap", "Cilacap", "07:00", "22:00"],
  ["Ruko S. Parman Malang", "Malang Kota", "00:01", "23:19"],
  ["Ruko STM", "Medan", "07:00", "23:19"],
  ["Ruko Sabang Jakarta Pusat", "Jakarta Pusat", "00:01", "23:19"],
  ["Ruko Sadang Purwakarta", "Purwakarta", "00:01", "23:00"],
  ["Ruko Sam Ratulangi Manado", "Manado", "07:58", "21:55"],
  ["Ruko Samanhudi Pemalang", "Pemalang", "08:15", "22:00"],
  ["Ruko Sangatta Kalimantan Timur", "Kutai Timur", "08:15", "22:30"],
  ["Ruko Satelit Utara Surabaya", "Surabaya", "00:01", "23:19"],
  ["Ruko Sawah Besar", "Jakarta Pusat", "00:01", "23:19"],
  ["Ruko Sawangan Depok", "Depok", "07:00", "21:30"],
  ["Ruko Sedayu City", "Jakarta Timur", "07:00", "23:00"],
  ["Ruko Selincah Jambi", "Jambi", "07:00", "23:15"],
  ["Ruko Sepatan Tangerang", "Tangerang Kabupaten", "00:15", "22:30"],
  ["Ruko Serang", "Serang Kota", "00:01", "23:19"],
  ["Ruko Serang Cibarusah", "Bekasi Kabupaten", "07:00", "21:30"],
  ["Ruko Serpong Garden", "Tangerang Kota", "07:00", "21:30"],
  ["Ruko Serua Depok", "Depok", "07:00", "23:00"],
  ["Ruko Sesetan", "Denpasar", "07:00", "22:30"],
  ["Ruko Setiabudi Medan", "Medan", "07:00", "23:15"],
  ["Ruko Setu Bekasi", "Bekasi Kabupaten", "00:01", "23:19"],
  ["Ruko Sewon Bantul", "Bantul", "00:01", "23:19"],
  ["Ruko Shilla Sawangan", "Depok", "07:00", "21:30"],
  ["Ruko Siliwangi Kuningan", "Kuningan", "00:01", "23:19"],
  ["Ruko Siliwangi Pamulang", "Tangerang Selatan", "00:01", "23:19"],
  ["Ruko Siliwangi Tasikmalaya", "Tasikmalaya Kota", "00:01", "23:00"],
  ["Ruko Simpang Bandara Palembang", "Palembang", "07:00", "22:30"],
  ["Ruko Simpang Simalingkar Medan", "Medan", "07:00", "23:19"],
  ["Ruko Sindanglaya Cipanas", "Cianjur", "07:30", "22:30"],
  ["Ruko Soekarno Hatta Balikpapan", "Balikpapan", "08:00", "22:00"],
  ["Ruko Sokaraja", "Banyumas", "07:00", "23:19"],
  ["Ruko Sorrento Gading Serpong", "Tangerang Kabupaten", "07:00", "21:30"],
  ["Ruko South City (ALVA)", "Tangerang Kota", "08:00", "19:30"],
  ["Ruko Sudirman Awal Bros Pekanbaru", "Pekanbaru", "07:00", "23:19"],
  ["Ruko Sudirman Bogor", "Bogor Kota", "08:00", "21:30"],
  ["Ruko Sudirman Dumai", "Dumai", "07:00", "23:15"],
  ["Ruko Sudirman Lampung", "Bandar Lampung", "07:00", "22:30"],
  ["Ruko Sudirman Manado", "Manado", "07:00", "21:30"],
  ["Ruko Sudirman Pekanbaru", "Pekanbaru", "07:00", "23:00"],
  ["Ruko Sudirman Sukabumi", "Sukabumi Kota", "07:00", "23:00"],
  ["Ruko Suharso Purwokerto", "Banyumas", "00:30", "23:00"],
  ["Ruko Sukahati Cibinong", "Bogor Kabupaten", "07:15", "22:00"],
  ["Ruko Sukajaya Serang", "Serang Kota", "07:00", "23:15"],
  ["Ruko Sukodono Sidoarjo", "Sidoarjo", "00:01", "23:19"],
  ["Ruko Sukowati Sragen", "Sragen", "07:00", "21:30"],
  ["Ruko Sukun Malang", "Malang Kota", "00:01", "23:19"],
  ["Ruko Sultan Abdurrahman Pontianak", "Pontianak Kota", "00:05", "23:19"],
  ["Ruko Sultan Hasanuddin Binjai", "Binjai", "07:00", "22:30"],
  ["Ruko Sultan Hasanuddin Dumai", "Dumai", "00:30", "23:00"],
  ["Ruko Sultan Hassanuddin Makassar", "Makassar", "00:01", "23:19"],
  ["Ruko Sumber Cirebon", "Cirebon Kabupaten", "00:01", "23:19"],
  ["Ruko Sumbersari Jember", "Jember", "00:01", "23:19"],
  ["Ruko Sumur Batu", "Jakarta Pusat", "00:01", "23:19"],
  ["Ruko Sunan Gunung Jati Cirebon", "Cirebon Kota", "00:15", "23:15"],
  ["Ruko Sunset Avenue Citra 8", "Jakarta Barat", "07:00", "21:30"],
  ["Ruko Surotokunto Karawang Timur", "Karawang", "00:01", "23:19"],
  ["Ruko Surya Kencana Pamulang", "Tangerang Kota", "00:01", "23:19"],
  ["Ruko Surya Sumantri", "Bandung Kabupaten", "07:00", "22:15"],
  ["Ruko Sutisna Senjaya Tasikmalaya", "Tasikmalaya Kota", "00:01", "23:19"],
  ["Ruko Sutomo Padang", "Padang", "07:00", "23:19"],
  ["Ruko Sutomo Ujung Medan", "Medan", "07:00", "23:19"],
  ["Ruko Syeh Quro Karawang", "Karawang", "07:00", "23:00"],
  ["Ruko Symphonie Harapan Indah Bekasi", "Bekasi Kabupaten", "00:01", "23:19"],
  ["Ruko TB Simatupang", "Jakarta Selatan", "00:10", "23:00"],
  ["Ruko TMP Taruna Tangerang", "Tangerang Kota", "06:00", "23:00"],
  ["Ruko Tabanan Bali", "Tabanan", "07:30", "22:30"],
  ["Ruko Tajur Bogor", "Bogor Kota", "00:15", "22:30"],
  ["Ruko Talagasari", "Tangerang Kabupaten", "07:00", "23:15"],
  ["Ruko Talun Cirebon", "Cirebon Kota", "00:01", "23:19"],
  ["Ruko Taman Dayu Pandaan", "Pasuruan Kabupaten", "06:15", "21:30"],
  ["Ruko Taman Galaxy", "Bekasi Kota", "00:01", "23:19"],
  ["Ruko Taman Kopo Indah 2", "Bandung Kota", "00:01", "23:19"],
  ["Ruko Taman Mutiara Palem", "Jakarta Barat", "07:00", "21:00"],
  ["Ruko Taman Semanan", "Jakarta Barat", "07:00", "22:30"],
  ["Ruko Taman Siswa Yogyakarta", "Yogyakarta", "00:01", "23:19"],
  ["Ruko Taman Sunter Indah", "Jakarta Utara", "07:00", "22:30"],
  ["Ruko Taman Ubud Karawaci", "Tangerang Kota", "07:00", "23:19"],
  ["Ruko Tamangapa Makassar", "Makassar", "07:30", "23:00"],
  ["Ruko Tambun Bekasi", "Bekasi Kabupaten", "07:00", "22:30"],
  ["Ruko Tanah Merdeka", "Jakarta Timur", "07:00", "23:00"],
  ["Ruko Tananima Parung", "Bogor Kabupaten", "07:00", "01:30"],
  ["Ruko Tanjung Balai", "Tanjung Balai", "00:01", "23:19"],
  ["Ruko Tanjung Morawa", "Deli Serdang", "00:01", "23:19"],
  ["Ruko Tanjung Uncang", "Batam", "07:15", "22:30"],
  ["Ruko Tapos Pekapuran Depok", "Depok", "07:00", "22:30"],
  ["Ruko Tarandam (Proklamasi Padang)", "Padang", "00:01", "23:19"],
  ["Ruko Tarum Barat Cikarang", "Bekasi Kabupaten", "07:00", "22:00"],
  ["Ruko Taruna Pulogadung", "Jakarta Timur", "08:00", "23:00"],
  ["Ruko Tebet Barat", "Jakarta Selatan", "00:20", "23:00"],
  ["Ruko Tebet Jakarta", "Jakarta Selatan", "00:01", "23:19"],
  ["Ruko Telagamas Semarang", "Semarang Kota", "00:01", "23:19"],
  ["Ruko Telagasari Kosambi Karawang", "Karawang", "07:00", "23:19"],
  ["Ruko Teluknaga Kab. Tangerang", "Tangerang Kabupaten", "07:00", "22:30"],
  ["Ruko Tembalang Semarang", "Semarang Kota", "06:00", "21:30"],
  ["Ruko Tembung", "Deli Serdang", "07:00", "23:19"],
  ["Ruko Tentara Pelajar Semarang", "Semarang Kota", "00:01", "23:19"],
  ["Ruko Teuku Umar Bali", "Denpasar", "00:01", "23:19"],
  ["Ruko Teuku Umar Bojonegoro", "Bojonegoro", "00:01", "23:19"],
  ["Ruko The Icon BSD", "Tangerang Kabupaten", "07:00", "23:19"],
  ["Ruko The Modern Arcade Tangerang", "Tangerang Kota", "07:00", "23:15"],
  ["Ruko Tiban Batam", "Batam", "00:01", "23:19"],
  ["Ruko Tlogosari Semarang", "Semarang Kabupaten", "00:01", "23:19"],
  ["Ruko Tole Iskandar", "Depok", "07:00", "21:30"],
  ["Ruko Topaz Summarecon Bekasi", "Bekasi Kota", "00:01", "23:19"],
  ["Ruko Tuminting Manado", "Manado", "00:01", "23:19"],
  ["Ruko Tuparev Cirebon", "Cirebon Kabupaten", "00:01", "23:19"],
  ["Ruko UIN (FCK)", "Tangerang Selatan", "00:01", "23:19"],
  ["Ruko UNJA Jambi", "Jambi", "00:01", "23:19"],
  ["Ruko UNSRI Indralaya Sumatera Selatan", "Ogan Ilir", "00:01", "23:05"],
  ["Ruko Ujung Berung Bandung", "Bandung Kota", "00:01", "23:19"],
  ["Ruko Urip Sumoharjo Makassar", "Makassar", "07:30", "23:00"],
  ["Ruko Utan Panjang", "Jakarta Pusat", "00:15", "23:15"],
  ["Ruko Vasanta Innopark", "Bekasi Kabupaten", "06:00", "21:30"],
  ["Ruko Vazza Graha Raya", "Tangerang Selatan", "07:00", "22:30"],
  ["Ruko Veteran Bekasi", "Bekasi Kota", "00:01", "23:19"],
  ["Ruko Veteran Blitar", "Blitar Kota", "00:01", "23:19"],
  ["Ruko Veteran Palembang", "Palembang", "06:15", "23:15"],
  ["Ruko Veteran Purwakarta", "Purwakarta", "07:00", "22:30"],
  ["Ruko Wachid Hasyim Kediri", "Kediri Kota", "07:15", "23:00"],
  ["Ruko Wahid Hasyim Jombang", "Jombang", "00:15", "23:15"],
  ["Ruko Waterpark Grand Depok City", "Depok", "00:01", "23:19"],
  ["Ruko Wibawa Mukti Bekasi", "Bekasi Kota", "06:30", "22:10"],
  ["Ruko Wiyung Surabaya", "Surabaya", "00:01", "23:19"],
  ["Ruko Wolter Monginsidi Bitung", "Bitung", "08:00", "21:30"],
  ["Ruko Wolter Monginsidi Semarang", "Semarang Kota", "00:01", "23:19"],
  ["Ruko Yos Sudarso Paal Dua Manado", "Manado", "08:00", "21:30"],
  ["Rumah Sakit Jakarta", "Jakarta Selatan", "07:00", "17:20"],
  ["SIM Square", "Semarang Kabupaten", "08:00", "20:30"],
  ["SPBU 34.122.08 Kebayoran Lama", "Jakarta Selatan", "00:01", "23:19"],
  ["SPBU 74.902.25 Pengayoman Makassar", "Makassar", "08:00", "22:00"],
  ["SPBU Aie Pacah Padang", "Padang", "07:00", "23:19"],
  ["SPBU Ampeldento Malang", "Malang Kabupaten", "06:00", "22:30"],
  ["SPBU Amplas", "Medan", "07:00", "23:19"],
  ["SPBU Artha Gading", "Jakarta Utara", "06:30", "22:00"],
  ["SPBU BP Alternatif Sentul", "Bogor Kabupaten", "06:00", "21:30"],
  ["SPBU Barombong Makassar", "Makassar", "07:00", "23:00"],
  ["SPBU Bunder Gresik", "Gresik", "06:00", "21:05"],
  ["SPBU COCO 31.129.02 Kuningan", "Jakarta Selatan", "07:00", "22:30"],
  ["SPBU COCO Pasar Kemuning Banjarbaru Drive Thru", "Banjarbaru", "07:00", "22:00"],
  ["SPBU Cisauk Tangerang", "Tangerang Kabupaten", "06:00", "21:30"],
  ["SPBU DODO (Raya Condet)", "Jakarta Timur", "07:00", "21:15"],
  ["SPBU DODO Pertamina (Raden Inten)", "Jakarta Timur", "09:00", "21:15"],
  ["SPBU Grogol Cilegon", "Cilegon", "07:00", "22:00"],
  ["SPBU Jagakarsa", "Jakarta Selatan", "06:30", "22:30"],
  ["SPBU Kapten Muslim", "Medan", "07:00", "23:19"],
  ["SPBU Kebonagung Pasuruan", "Pasuruan Kota", "07:00", "21:30"],
  ["SPBU Kedungturi Sidoarjo", "Sidoarjo", "00:01", "23:19"],
  ["SPBU Leuwinanggung", "Depok", "07:00", "20:25"],
  ["SPBU Lontar Surabaya", "Surabaya", "06:00", "21:15"],
  ["SPBU Minangkabau Jakarta Selatan (Container)", "Jakarta Selatan", "07:00", "21:30"],
  ["SPBU Pertamina (Andalas Makassar)", "Makassar", "08:00", "21:30"],
  ["SPBU Pertamina (Gandaria Pasar Rebo)", "Jakarta Timur", "07:00", "21:30"],
  ["SPBU Pertamina (Gatot Subroto)", "Jakarta Selatan", "00:01", "23:15"],
  ["SPBU Pertamina (Gedong Panjang)", "Jakarta Utara", "07:00", "21:30"],
  ["SPBU Pertamina (Jatipadang)", "Jakarta Selatan", "06:00", "21:30"],
  ["SPBU Pertamina (Kalimalang Duren Sawit)", "Jakarta Timur", "07:00", "21:30"],
  ["SPBU Pertamina (Kamal Muara)", "Jakarta Utara", "07:00", "20:00"],
  ["SPBU Pertamina (Kapten Tendean)", "Jakarta Selatan", "07:00", "21:00"],
  ["SPBU Pertamina (Lenteng Agung)", "Jakarta Selatan", "00:01", "23:19"],
  ["SPBU Pertamina (M. Kahfi II)", "Jakarta Selatan", "07:00", "21:15"],
  ["SPBU Pertamina (Ngagel) (Drive Thru)", "Surabaya", "00:01", "23:19"],
  ["SPBU Pertamina (Perintis Makassar)", "Makassar", "07:15", "23:19"],
  ["SPBU Pertamina (Pulo Gebang)", "Jakarta Timur", "07:00", "21:30"],
  ["SPBU Pertamina (Radjiman Cakung)", "Jakarta Timur", "08:00", "21:30"],
  ["SPBU Pertamina (Tongkol)", "Jakarta Utara", "07:00", "22:15"],
  ["SPBU Pertamina (Ujung Menteng)", "Jakarta Timur", "07:00", "21:30"],
  ["SPBU Pertamina 34-134.15 Pondok Kopi", "Jakarta Timur", "07:00", "21:30"],
  ["SPBU Pertamina 34.132.05 Perintis Kemerdekaan Jakarta Timur", "Jakarta Timur", "06:30", "23:19"],
  ["SPBU Pertamina DODO (Kp. Rambutan)", "Jakarta Timur", "00:01", "23:19"],
  ["SPBU Sepinggan Balikpapan", "Balikpapan", "00:01", "23:19"],
  ["SPBU Shell Gatot Subroto", "Jakarta Selatan", "07:00", "21:30"],
  ["SPBU Sunter Kemayoran", "Jakarta Utara", "00:01", "23:19"],
  ["SPBU Tanah Tinggi", "Jakarta Pusat", "07:00", "21:30"],
  ["SPBU Terban Yogyakarta", "Yogyakarta", "00:01", "23:19"],
  ["SPBU Timoho Yogyakarta", "Yogyakarta", "06:00", "22:30"],
  ["SPBU Volvo", "Jakarta Selatan", "07:00", "21:30"],
  ["Sahid Sudirman", "Jakarta Pusat", "07:00", "20:00"],
  ["Samarinda Central Plaza", "Samarinda", "08:00", "22:30"],
  ["Samatta Makassar", "Gowa", "00:40", "23:00"],
  ["Samesta Mahata Tanjung Barat", "Jakarta Selatan", "06:30", "21:30"],
  ["San Antonio Surabaya", "Surabaya", "06:00", "22:20"],
  ["Sawojajar Malang", "Malang Kota", "00:01", "23:19"],
  ["Season City", "Jakarta Barat", "09:00", "20:30"],
  ["Sedati Sidoarjo", "Sidoarjo", "00:01", "23:19"],
  ["Sekupang Batam", "Batam", "00:01", "23:19"],
  ["Senayan Park", "Jakarta Pusat", "10:00", "21:30"],
  ["Sentosa Depok", "Depok", "07:00", "23:00"],
  ["Serdam Pontianak", "Pontianak Kota", "07:00", "23:00"],
  ["Serpong Paradise Walk", "Tangerang Kota", "10:00", "21:30"],
  ["Setiabudi Jakarta Selatan", "Jakarta Selatan", "00:05", "23:19"],
  ["Setiabudi One", "Jakarta Selatan", "07:00", "20:30"],
  ["Shell (Tanjung Barat)", "Jakarta Selatan", "07:00", "21:30"],
  ["Shell Antasari", "Jakarta Selatan", "07:00", "21:00"],
  ["Shell Cipinang", "Jakarta Timur", "09:00", "20:30"],
  ["Shell Ciputat 1", "Jakarta Selatan", "07:00", "20:15"],
  ["Shell Cirebon", "Cirebon Kabupaten", "07:00", "21:30"],
  ["Shell Citraland Cirebon (Drive Thru)", "Cirebon Kota", "08:00", "21:30"],
  ["Shell Cut Mutia", "Bekasi Kota", "07:00", "21:30"],
  ["Shell Daan Mogot 1", "Jakarta Barat", "07:00", "21:00"],
  ["Shell Dupak", "Surabaya", "06:00", "21:30"],
  ["Shell Galuhmas Karawang", "Karawang", "07:00", "21:15"],
  ["Shell Gunung Sahari", "Jakarta Pusat", "07:00", "21:30"],
  ["Shell Hasyim Ashari", "Jakarta Pusat", "06:00", "19:15"],
  ["Shell Kedoya", "Jakarta Barat", "06:00", "20:40"],
  ["Shell Pamulang", "Tangerang Selatan", "07:00", "21:15"],
  ["Shell Pasar Minggu", "Jakarta Selatan", "07:00", "21:30"],
  ["Shell Puspitek Tangerang", "Tangerang Selatan", "07:00", "21:30"],
  ["Shell Semper Koja", "Jakarta Utara", "07:00", "21:00"],
  ["Shell Suwarna Cengkareng", "Tangerang Kabupaten", "07:00", "21:00"],
  ["Shinta Tangerang", "Tangerang Kabupaten", "07:00", "21:15"],
  ["Simpang 6 Teuku Umar Bali", "Denpasar", "00:01", "23:19"],
  ["Singapore Station 2 Adam Malik", "Medan", "00:01", "23:19"],
  ["Singapore Station Brig. Katamso", "Medan", "07:00", "23:19"],
  ["Singapore Station M. Isa", "Palembang", "07:30", "23:10"],
  ["Singaraja Bali", "Buleleng", "07:00", "21:30"],
  ["Singosari Malang", "Malang Kota", "00:01", "23:19"],
  ["Sipin Jambi (Container) Drive Thru", "Jambi", "00:01", "23:19"],
  ["Sisingamangaraja Medan (DT)", "Medan", "00:01", "23:19"],
  ["Skyline Building", "Jakarta Pusat", "07:00", "21:30"],
  ["Slamet Riyadi Samarinda", "Samarinda", "00:01", "23:19"],
  ["Slawi Jawa Tengah", "Tegal Kabupaten", "07:00", "22:15"],
  ["Sleman City Hall", "Yogyakarta", "09:00", "21:30"],
  ["Social Market Palembang", "Palembang", "07:40", "21:30"],
  ["Solo Square", "Surakarta (Solo)", "10:00", "21:30"],
  ["Sopo Del Tower", "Jakarta Selatan", "07:00", "17:00"],
  ["Sriwijaya Mataram", "Mataram", "07:00", "22:45"],
  ["Stand Alone Ijen Malang", "Malang Kota", "00:01", "23:19"],
  ["Stasiun Cilebut", "Bogor Kabupaten", "07:00", "22:15"],
  ["Stasiun Citayam", "Bogor Kota", "07:00", "22:15"],
  ["Stasiun Duren Kalibata", "Jakarta Selatan", "06:00", "21:30"],
  ["Stasiun Duri", "Jakarta Barat", "06:00", "21:30"],
  ["Stasiun Gambir Selatan", "Jakarta Pusat", "00:01", "23:19"],
  ["Stasiun Gubeng Surabaya", "Surabaya", "06:00", "19:45"],
  ["Stasiun KCJB Halim", "Jakarta Timur", "06:00", "21:00"],
  ["Stasiun Palmerah", "Jakarta Pusat", "06:00", "21:30"],
  ["Stasiun Parung Panjang", "Bogor Kabupaten", "06:45", "21:30"],
  ["Stasiun Pasar Minggu", "Jakarta Selatan", "06:00", "21:30"],
  ["Stasiun Pasar Turi", "Surabaya", "05:00", "21:30"],
  ["Stasiun Senen", "Jakarta Pusat", "00:01", "23:19"],
  ["Stasiun Solo Balapan", "Surakarta (Solo)", "06:00", "21:00"],
  ["Stasiun Tabing Padang (Bondex)", "Padang", "07:00", "22:30"],
  ["Stasiun Tawang", "Semarang Kabupaten", "00:01", "23:19"],
  ["Sudirman Park", "Jakarta Pusat", "07:00", "21:15"],
  ["Sulawesi Surabaya", "Surabaya", "00:05", "23:19"],
  ["Sultan Agung Bekasi", "Bekasi Kota", "00:01", "23:19"],
  ["Sultan Agung Semarang", "Semarang Kota", "00:01", "23:19"],
  ["Summarecon Bogor", "Bogor Kabupaten", "07:15", "21:15"],
  ["Summarecon Digital Center (SDC Serpong)", "Tangerang Kota", "08:00", "21:30"],
  ["Summarecon Mall Bandung Island", "Bandung Kota", "10:00", "21:30"],
  ["Summarecon Mall Bekasi", "Bekasi Kabupaten", "09:00", "21:30"],
  ["Summarecon Mall Serpong", "Tangerang Kota", "09:55", "21:45"],
  ["Summitmas Tower", "Jakarta Selatan", "07:00", "18:00"],
  ["Sun Plaza", "Medan", "09:00", "21:30"],
  ["Sunrise Mall Mojokerto", "Mojokerto Kota", "07:00", "21:00"],
  ["Sunset Quay", "Makassar", "08:00", "23:10"],
  ["Super Indo Basilica", "Palembang", "08:00", "21:15"],
  ["Super Indo Cerewed Bekasi", "Bekasi Kota", "07:00", "21:30"],
  ["Super Indo Citraland Utara Surabaya", "Surabaya", "07:00", "21:30"],
  ["Super Indo Gaplek", "Tangerang Kota", "08:00", "20:50"],
  ["Super Indo Jatibening", "Bekasi Kota", "09:00", "20:30"],
  ["Super Indo Mastrip", "Surabaya", "07:00", "21:30"],
  ["Super Indo Pajajaran", "Bogor Kota", "08:00", "20:15"],
  ["Super Indo Parangtritis Yogyakarta", "Yogyakarta", "06:00", "22:30"],
  ["Super Indo Pinang (Container)", "Tangerang Kota", "07:00", "22:15"],
  ["Super Indo Ronggowarsito", "Surakarta (Solo)", "07:30", "21:20"],
  ["Superindo Limus Pratama", "Bogor Kabupaten", "08:00", "20:30"],
  ["Supermall Karawaci", "Tangerang Kabupaten", "10:00", "21:30"],
  ["Suroyo Probolinggo", "Probolinggo Kota", "00:01", "23:19"],
  ["Sutomo Lubuk Pakam", "Deli Serdang", "00:01", "23:19"],
  ["Sutoyo Samarinda", "Samarinda", "00:01", "23:00"],
  ["Suzuya Plaza Binjai", "Binjai", "07:00", "21:30"],
  ["Suzuya Plaza Tamora", "Deli Serdang", "09:00", "21:30"],
  ["Suzuya Rantau Prapat Mall", "Labuhan Batu", "09:00", "21:30"],
  ["T2D Keberangkatan Bandara Soekarno Hatta", "Tangerang Kota", "00:01", "23:19"],
  ["T2E Kedatangan Bandara Soekarno Hatta", "Tangerang Kota", "06:00", "23:00"],
  ["T2F Keberangkatan Bandara Soekarno Hatta", "Tangerang Kota", "05:00", "19:30"],
  ["Taman Ismail Marzuki", "Jakarta Pusat", "07:00", "21:30"],
  ["Taman Royal Cipondoh", "Tangerang Kota", "07:00", "21:15"],
  ["Tamini Square", "Jakarta Timur", "09:00", "20:30"],
  ["Tanah Bumbu Batulicin Kalimantan Selatan", "Tanah Bumbu", "00:15", "23:15"],
  ["Tangerang City Mall", "Tangerang Kabupaten", "10:00", "21:30"],
  ["Tanjung Duren Jakarta Barat", "Jakarta Barat", "00:15", "22:30"],
  ["Tegal Rotan Tangerang Selatan", "Tangerang Selatan", "07:00", "23:29"],
  ["Telaga Bestari", "Tangerang Kabupaten", "07:00", "21:30"],
  ["Telanaipura Jambi", "Jambi", "00:01", "23:19"],
  ["Tempo Pavilion 1", "Jakarta Selatan", "07:00", "18:00"],
  ["Tempo Scan Tower", "Jakarta Selatan", "07:00", "17:30"],
  ["Teras Kota", "Tangerang Selatan", "09:00", "21:30"],
  ["Terminal Bus Purabaya Sidoarjo Jawa Timur", "Sidoarjo", "07:00", "22:00"],
  ["Terminal Keberangkatan Bandara Ahmad Yani Semarang", "Semarang Kota", "05:00", "19:30"],
  ["Terminal Kedatangan Domestik Bandara Kualanamu Deli Serdang", "Deli Serdang", "00:01", "23:19"],
  ["Terminal Kedatangan Domestik Bandara Ngurah Rai Bali", "Denpasar", "07:00", "21:30"],
  ["Thamrin City", "Jakarta Pusat", "08:00", "20:00"],
  ["Thamrine Nine", "Jakarta Pusat", "07:00", "19:20"],
  ["The Breeze BSD", "Tangerang Kabupaten", "08:00", "21:30"],
  ["The Crest West Vista", "Jakarta Barat", "07:00", "20:45"],
  ["The Pakuwon Mall Bekasi", "Bekasi Kota", "10:00", "21:30"],
  ["The Park Mall Solo", "Surakarta (Solo)", "10:00", "21:30"],
  ["The Park Pejaten", "Jakarta Selatan", "09:00", "21:30"],
  ["The Square Surabaya", "Surabaya", "00:05", "23:00"],
  ["The Tower Jakarta", "Jakarta Selatan", "07:02", "18:15"],
  ["The Vida Kebon Jeruk", "Jakarta Barat", "07:00", "17:30"],
  ["Timbang Langkat Binjai (DT)", "Binjai", "00:01", "23:19"],
  ["Tirtayasa Cilegon", "Cilegon", "00:01", "23:19"],
  ["Tlogomas Malang", "Malang Kota", "00:15", "23:00"],
  ["Tokyo Hub Pantai Indah Kapuk 2", "Tangerang Kabupaten", "07:00", "21:00"],
  ["Tomohon", "Tomohon", "08:00", "21:30"],
  ["Toserba Yogya (Cherbon Junction)", "Cirebon Kota", "08:10", "20:15"],
  ["Toserba Yogya (Ciumbuleuit)", "Bandung Kabupaten", "07:00", "21:30"],
  ["Toserba Yogya Karawang", "Karawang", "07:00", "20:30"],
  ["Trans Studio Mall Bandung", "Bandung Kota", "10:00", "21:30"],
  ["Trans Studio Mall Makassar", "Makassar", "10:00", "21:30"],
  ["TransStudio Mall Cibubur", "Depok", "10:00", "21:30"],
  ["Transmart Buah Batu Square Bandung", "Bandung Kabupaten", "10:00", "21:30"],
  ["Transyogi", "Bogor Kabupaten", "00:01", "23:19"],
  ["Tulungagung", "Tulungagung", "00:01", "23:19"],
  ["Tunjungan Plaza 3", "Surabaya", "10:00", "21:30"],
  ["U Town Bintaro", "Tangerang Selatan", "07:00", "23:00"],
  ["Ubertos Bandung", "Bandung Kota", "10:00", "21:00"],
  ["Udayana Hub Jimbaran", "Badung", "00:01", "23:19"],
  ["Universitas Indonesia", "Depok", "07:30", "18:30"],
  ["Urban Hub Palmerah", "Jakarta Barat", "00:01", "23:19"],
  ["Urip Sumoharjo Ponorogo", "Ponorogo", "00:01", "23:19"],
  ["Utan Kayu (Container)", "Jakarta Timur", "00:01", "23:19"],
  ["Vatulemo Park Palu", "Palu", "08:00", "23:00"],
  ["WTC Batanghari", "Jambi", "09:00", "21:30"],
  ["WTC Sudirman", "Jakarta Selatan", "07:00", "20:15"],
  ["Warakas Jakarta Utara", "Jakarta Utara", "00:01", "23:19"],
  ["Waru Sidoarjo", "Surabaya", "00:01", "23:19"],
  ["Wisma BNI 46", "Jakarta Pusat", "07:00", "19:00"],
  ["Wolter Monginsidi Manado", "Manado", "08:00", "21:30"],
  ["Yogya Grand Kepatihan", "Bandung Kota", "08:15", "21:15"],
  ["ZA Pagar Alam Kedaton", "Bandar Lampung", "07:00", "23:10"],
  ["Zona Blu x GOFIT GBK", "Jakarta Pusat", "06:00", "21:30"]
];

// src/foreOfficialOutlets.ts
var FORE_OFFICIAL_OUTLET_ROWS = [
  ["Bukittinggi", "Agam", "08:00", "22:00"],
  ["Ambon Manise Square", "Ambon", "07:00", "22:00"],
  ["Kisaran Sumatra Utara", "Asahan", "09:00", "22:00"],
  ["Boarding Domestic I Gusti Ngurah Rai", "Badung", "05:00", "21:00"],
  ["Dewi Sri,Bali", "Badung", "06:30", "22:30"],
  ["Jimbaran, Bali", "Badung", "07:00", "22:00"],
  ["E-Walk Balikpapan Superblock", "Balikpapan", "08:00", "22:00"],
  ["MT. Haryono Balikpapan", "Balikpapan", "07:00", "23:00"],
  ["Mall Balikpapan Baru", "Balikpapan", "08:00", "22:00"],
  ["Pentacity", "Balikpapan", "10:00", "22:00"],
  ["Banda Aceh", "Banda Aceh", "08:00", "23:00"],
  ["Suzuya Banda Aceh", "Banda Aceh", "08:00", "22:00"],
  ["Ahmad Yani Lampung", "Bandar Lampung", "06:30", "23:00"],
  ["Antasari, Lampung", "Bandar Lampung", "06:30", "23:00"],
  ["Mall Boemi Kedaton", "Bandar Lampung", "09:00", "22:00"],
  ["BEI Jawa Barat", "Bandung", "07:00", "22:00"],
  ["Bandung Indah Plaza", "Bandung", "10:00", "22:00"],
  ["Burangrang Bandung", "Bandung", "07:00", "23:00"],
  ["Cihampelas Walk", "Bandung", "07:00", "22:00"],
  ["Ciumbuleuit", "Bandung", "07:00", "22:00"],
  ["Dbotanica Bandung", "Bandung", "07:00", "22:00"],
  ["Dipatiukur, Bandung", "Bandung", "07:00", "23:00"],
  ["Festival City Link Bandung", "Bandung", "10:00", "22:00"],
  ["Griya Buah Batu", "Bandung", "07:00", "22:00"],
  ["Kings Bandung", "Bandung", "10:00", "21:00"],
  ["Kopo Bandung", "Bandung", "06:00", "23:00"],
  ["Mekarwangi Bandung", "Bandung", "07:00", "22:00"],
  ["Paris Van Java", "Bandung", "09:00", "22:00"],
  ["Paskal 23 Heritage", "Bandung", "06:30", "23:00"],
  ["Plaza Parahyangan", "Bandung", "10:00", "20:00"],
  ["Riau Hub Cihapit", "Bandung", "06:30", "23:00"],
  ["Riau Martadinata", "Bandung", "07:00", "23:00"],
  ["Setiabudi Bandung", "Bandung", "07:00", "23:00"],
  ["Summarecon Mall Bandung", "Bandung", "08:00", "22:00"],
  ["Tenth Avenue, Bandung", "Bandung", "08:00", "22:00"],
  ["Trans Studio Mall Bandung", "Bandung", "07:00", "23:00"],
  ["Ujung Berung", "Bandung", "07:00", "22:00"],
  ["Yogya Sumber Sari Junction", "Bandung", "08:00", "21:00"],
  ["Ahmad Yani Banjarmasin", "Banjar", "06:30", "22:00"],
  ["Duta Mall Banjarmasin", "Banjar", "09:00", "22:00"],
  ["Hasan Basri Banjarmasin", "Banjar", "06:30", "22:00"],
  ["Banjarbaru", "Banjarbaru", "06:30", "22:30"],
  ["Grand Palace Park Banjarbaru", "Banjarbaru", "07:00", "23:00"],
  ["Opi Mall", "Banyuasin", "09:00", "22:00"],
  ["Ahmad Yani Banyuwangi", "Banyuwangi", "07:00", "22:00"],
  ["Baloi Batam", "Batam", "07:00", "23:00"],
  ["Belian Batam", "Batam", "09:00", "23:00"],
  ["Bengkong Batam", "Batam", "08:00", "23:00"],
  ["K Square", "Batam", "09:00", "22:00"],
  ["Megamall Batam Center", "Batam", "09:00", "22:00"],
  ["Pollux Shopping Centre, Batam", "Batam", "09:00", "22:00"],
  ["Aeon Mall Deltamas", "Bekasi", "10:00", "22:00"],
  ["Caman Bekasi", "Bekasi", "06:30", "22:30"],
  ["Grand Kota Bintang", "Bekasi", "06:30", "22:00"],
  ["Grand Metropolitan Mall", "Bekasi", "09:00", "22:00"],
  ["Grand Wisata", "Bekasi", "06:30", "23:00"],
  ["Harapan Indah", "Bekasi", "07:00", "22:00"],
  ["Jatiasih", "Bekasi", "06:30", "22:00"],
  ["Jatimulya Bekasi", "Bekasi", "07:00", "22:00"],
  ["Jatiwaringin", "Bekasi", "06:30", "22:00"],
  ["Jatiwarna", "Bekasi", "06:30", "22:00"],
  ["Kartini Bekasi", "Bekasi", "07:00", "23:00"],
  ["Kemang Pratama Bekasi", "Bekasi", "06:30", "22:00"],
  ["Komsen Jatiasih", "Bekasi", "06:30", "22:00"],
  ["Living Plaza Jababeka", "Bekasi", "09:00", "22:00"],
  ["Living World Grand Wisata", "Bekasi", "10:00", "22:00"],
  ["Mall Ciputra Cibubur", "Bekasi", "07:00", "22:00"],
  ["Mega Bekasi Hypermall", "Bekasi", "07:00", "22:00"],
  ["Meikarta District 1", "Bekasi", "06:30", "23:00"],
  ["Metropolitan Mall Bekasi", "Bekasi", "07:00", "22:00"],
  ["Pakuwon Mall Bekasi", "Bekasi", "09:00", "22:00"],
  ["Summarecon Mall Bekasi", "Bekasi", "08:00", "22:00"],
  ["Taman Galaxy", "Bekasi", "07:00", "23:00"],
  ["The Hive Bekasi", "Bekasi", "06:30", "22:00"],
  ["Vasanta Cikarang", "Bekasi", "07:00", "22:00"],
  ["Bencoolen", "Bengkulu", "10:00", "22:00"],
  ["Binjai Super Mall", "Binjai", "10:00", "22:00"],
  ["Aeon Mall Sentul", "Bogor", "10:00", "22:00"],
  ["Bangbarung Bogor", "Bogor", "07:00", "22:00"],
  ["Cibinong City Mall", "Bogor", "10:00", "22:00"],
  ["Ciomas Bogor", "Bogor", "07:00", "22:00"],
  ["Dramaga Bogor", "Bogor", "07:00", "22:00"],
  ["Kota Wisata, Cibubur", "Bogor", "06:30", "22:30"],
  ["Living World Kota Wisata Cibubur", "Bogor", "09:30", "22:00"],
  ["Siliwangi Bogor", "Bogor", "07:00", "22:00"],
  ["Sukahati Bogor", "Bogor", "06:30", "22:00"],
  ["Superindo Pahlawan", "Bogor", "07:00", "22:00"],
  ["Yasmin Square Bogor", "Bogor", "06:30", "22:00"],
  ["Yogya Bogor Junction", "Bogor", "08:00", "21:30"],
  ["Citimall Bontang", "Bontang", "10:00", "22:00"],
  ["KH Abdullah Cianjur", "Cianjur", "07:00", "22:00"],
  ["Cikarang Festival", "Cikarang", "06:30", "23:00"],
  ["S Parman Cilacap", "Cilacap", "07:00", "22:00"],
  ["S.A Tirtayasa Cilegon", "Cilegon", "07:00", "23:00"],
  ["Cimahi, Bandung", "Cimahi", "07:00", "23:00"],
  ["Cirebon Super Block Mall", "Cirebon", "10:00", "22:00"],
  ["Sumber Cirebon", "Cirebon", "07:00", "23:00"],
  ["Superindo Kalijaga", "Cirebon", "08:00", "22:00"],
  ["Tuparev, Cirebon", "Cirebon", "06:30", "23:00"],
  ["Gatot Subroto, Bali", "Denpasar", "07:00", "22:00"],
  ["Gatsu Barat", "Denpasar", "07:00", "22:00"],
  ["Icon Bali", "Denpasar", "10:00", "22:00"],
  ["Mahendradata, Padangsambian, Bali", "Denpasar", "07:00", "22:00"],
  ["Renon", "Denpasar", "07:00", "22:00"],
  ["Sesetan, Bali", "Denpasar", "07:00", "22:00"],
  ["Simpang Enam, Teuku Umar, Bali", "Denpasar", "07:00", "22:30"],
  ["Alternative Cibubur", "Depok", "06:30", "22:30"],
  ["Cinere", "Depok", "07:00", "22:00"],
  ["DMall Depok", "Depok", "09:00", "22:00"],
  ["Felicity Sawangan", "Depok", "07:00", "22:00"],
  ["Grand Depok City", "Depok", "07:00", "22:00"],
  ["Kelapa Dua Depok", "Depok", "07:00", "22:00"],
  ["Margo City", "Depok", "10:00", "22:00"],
  ["Margonda Raya Depok", "Depok", "06:30", "22:30"],
  ["Meruyung, Depok", "Depok", "07:00", "22:00"],
  ["Sawangan", "Depok", "07:00", "22:00"],
  ["Shila at Sawangan", "Depok", "06:30", "22:30"],
  ["Sukmajaya Depok", "Depok", "07:00", "22:00"],
  ["DUMAI", "Dumai", "07:00", "23:00"],
  ["Ciplaz Garut", "Garut", "09:00", "22:00"],
  ["Batu Bulan Bali", "Gianyar", "07:00", "22:00"],
  ["Gianyar Bali", "Gianyar", "07:00", "22:00"],
  ["Ubud, Bali", "Gianyar", "07:00", "22:00"],
  ["Nani Wartabone", "Gorontalo", "06:30", "22:30"],
  ["Citraland Celebes", "Gowa", "07:00", "22:00"],
  ["Gress Mall Gresik", "Gresik", "06:30", "22:30"],
  ["Mall Indramayu", "Indramayu", "07:00", "23:00"],
  ["Central Park", "Jakarta Barat", "10:00", "22:00"],
  ["Central Park 2", "Jakarta Barat", "10:00", "22:00"],
  ["Citra 2", "Jakarta Barat", "07:00", "22:30"],
  ["Citra 6", "Jakarta Barat", "07:00", "22:30"],
  ["Citywalk Gajah Mada", "Jakarta Barat", "08:00", "21:00"],
  ["Daan Mogot", "Jakarta Barat", "07:00", "19:00"],
  ["Greenville, Jakarta", "Jakarta Barat", "07:00", "23:00"],
  ["Joglo Raya", "Jakarta Barat", "07:00", "21:00"],
  ["Kemanggisan", "Jakarta Barat", "07:00", "23:00"],
  ["Mandala Tomang", "Jakarta Barat", "07:00", "22:00"],
  ["Meruya Ilir", "Jakarta Barat", "07:00", "22:00"],
  ["Meruya Selatan", "Jakarta Barat", "07:00", "23:00"],
  ["Pesanggrahan", "Jakarta Barat", "07:00", "22:00"],
  ["Puri Kembangan", "Jakarta Barat", "07:00", "21:00"],
  ["Semanan", "Jakarta Barat", "07:00", "23:00"],
  ["Tanjung Duren", "Jakarta Barat", "07:00", "23:00"],
  ["Tanjung Duren Raya 9", "Jakarta Barat", "07:00", "23:00"],
  ["Bendungan Hilir", "Jakarta Pusat", "07:00", "22:00"],
  ["Cempaka Putih", "Jakarta Pusat", "06:30", "22:30"],
  ["Cideng", "Jakarta Pusat", "07:00", "21:00"],
  ["Cikini", "Jakarta Pusat", "06:30", "22:30"],
  ["Citra Xperience", "Jakarta Pusat", "06:30", "22:00"],
  ["Djakarta Theater", "Jakarta Pusat", "07:00", "20:00"],
  ["FX Sudirman", "Jakarta Pusat", "07:00", "22:00"],
  ["Green Pramuka Square Mall", "Jakarta Pusat", "06:30", "22:30"],
  ["Panin Drive Thru", "Jakarta Pusat", "07:00", "19:00"],
  ["Petamburan Hub", "Jakarta Pusat", "07:00", "22:00"],
  ["Plaza Indonesia", "Jakarta Pusat", "07:00", "22:00"],
  ["Salemba Tengah", "Jakarta Pusat", "07:00", "23:00"],
  ["Senayan City", "Jakarta Pusat", "10:00", "22:00"],
  ["Thamrin Plaza Jakarta", "Jakarta Pusat", "07:00", "20:00"],
  ["Thamrin Residence", "Jakarta Pusat", "08:00", "21:00"],
  ["The Grove Kebon Sirih", "Jakarta Pusat", "06:00", "22:00"],
  ["AEON Tanjung Barat", "Jakarta Selatan", "10:00", "22:00"],
  ["Arteri Pondok Indah", "Jakarta Selatan", "06:30", "23:00"],
  ["Cibis", "Jakarta Selatan", "06:30", "18:30"],
  ["Cipete", "Jakarta Selatan", "06:30", "22:30"],
  ["De Entrance Arkadia", "Jakarta Selatan", "07:00", "21:00"],
  ["Epiwalk", "Jakarta Selatan", "07:00", "22:00"],
  ["Gama Tower", "Jakarta Selatan", "07:00", "19:00"],
  ["Gandaria City", "Jakarta Selatan", "08:00", "22:00"],
  ["Jati Barat", "Jakarta Selatan", "06:30", "22:00"],
  ["Kalibata City", "Jakarta Selatan", "06:30", "22:30"],
  ["Karang Tengah Lebak Bulus", "Jakarta Selatan", "06:30", "22:00"],
  ["Kebagusan", "Jakarta Selatan", "07:00", "19:00"],
  ["Kebayoran Lama", "Jakarta Selatan", "06:30", "22:00"],
  ["Kemang Raya", "Jakarta Selatan", "07:00", "23:00"],
  ["Kota Kasablanka", "Jakarta Selatan", "08:00", "22:00"],
  ["Kuningan City", "Jakarta Selatan", "06:30", "22:00"],
  ["Lippo Mall Nusantara", "Jakarta Selatan", "08:00", "22:00"],
  ["Lotte Shopping Avenue", "Jakarta Selatan", "07:00", "22:00"],
  ["M. Kahfi", "Jakarta Selatan", "06:30", "22:00"],
  ["Mampang Jakarta", "Jakarta Selatan", "07:00", "23:00"],
  ["Millennium Cenntenial Center 2", "Jakarta Selatan", "07:00", "19:00"],
  ["Millennium Centennial Center", "Jakarta Selatan", "07:00", "18:00"],
  ["Petogogan", "Jakarta Selatan", "07:00", "22:00"],
  ["Plaza Festival", "Jakarta Selatan", "07:00", "22:00"],
  ["Pondok Labu Raya", "Jakarta Selatan", "07:00", "22:00"],
  ["RC Veteran Jakarta", "Jakarta Selatan", "06:30", "22:30"],
  ["RDTX Square (Ex Menara Standard Chartered)", "Jakarta Selatan", "07:00", "18:00"],
  ["Senopati", "Jakarta Selatan", "09:30", "19:00"],
  ["Setiabudi Barat Jakarta", "Jakarta Selatan", "06:30", "22:30"],
  ["TIS Square", "Jakarta Selatan", "07:00", "21:00"],
  ["Tebet", "Jakarta Selatan", "07:00", "22:00"],
  ["WTC Sudirman", "Jakarta Selatan", "07:00", "19:00"],
  ["Wolter Monginsidi", "Jakarta Selatan", "06:30", "22:00"],
  ["AEON Mall JGC", "Jakarta Timur", "07:00", "22:00"],
  ["Balai Pustaka Rawamangun", "Jakarta Timur", "06:30", "22:30"],
  ["Buaran", "Jakarta Timur", "06:30", "23:00"],
  ["Cijantung", "Jakarta Timur", "06:30", "22:30"],
  ["Condet", "Jakarta Timur", "06:30", "22:00"],
  ["Dewi Sartika", "Jakarta Timur", "06:30", "22:00"],
  ["JTOWN Jatinegara", "Jakarta Timur", "06:30", "22:30"],
  ["Kalimalang", "Jakarta Timur", "06:30", "23:00"],
  ["Lap Tembak Arundina Cibubur", "Jakarta Timur", "06:30", "22:30"],
  ["Lippoicon Cibubur", "Jakarta Timur", "09:00", "22:00"],
  ["Mall Basura", "Jakarta Timur", "06:30", "22:30"],
  ["Otista Raya", "Jakarta Timur", "07:00", "22:00"],
  ["Paus Rawamangun", "Jakarta Timur", "06:30", "22:30"],
  ["Pondok Bambu", "Jakarta Timur", "06:30", "22:30"],
  ["Pondok Kopi", "Jakarta Timur", "06:30", "22:30"],
  ["Rawamangun Muka Timur", "Jakarta Timur", "07:00", "21:00"],
  ["Sakura Garden City Jakarta", "Jakarta Timur", "06:30", "22:30"],
  ["Sedayu City Cakung", "Jakarta Timur", "06:30", "22:30"],
  ["Tamini Square", "Jakarta Timur", "07:00", "22:00"],
  ["The Amboja, Jakarta", "Jakarta Timur", "07:00", "22:00"],
  ["Baywalk Mall", "Jakarta Utara", "10:00", "21:45"],
  ["Elang Laut PIK", "Jakarta Utara", "07:00", "23:00"],
  ["Greenlake Sunter", "Jakarta Utara", "06:30", "22:30"],
  ["Mall Artha Gading", "Jakarta Utara", "10:00", "22:00"],
  ["Muara Karang", "Jakarta Utara", "07:00", "22:00"],
  ["Pantai Indah Kapuk", "Jakarta Utara", "07:00", "21:00"],
  ["Ruko Kelapa Gading", "Jakarta Utara", "06:30", "21:30"],
  ["Sunter Mall", "Jakarta Utara", "07:00", "22:00"],
  ["Urban Farm", "Jakarta Utara", "07:00", "22:00"],
  ["Wisma Gading Permai", "Jakarta Utara", "06:30", "21:30"],
  ["Sipin, Jambi", "Jambi", "07:00", "23:00"],
  ["The Hok Jambi", "Jambi", "07:00", "23:00"],
  ["WTC Batanghari Jambi", "Jambi", "09:00", "22:00"],
  ["Kartini, Jember", "Jember", "07:00", "22:00"],
  ["Galuh Mas Karawang", "Karawang", "07:00", "23:00"],
  ["Kertabumi Karawang", "Karawang", "07:00", "23:00"],
  ["Resinda Park Karawang", "Karawang", "09:00", "22:00"],
  ["Hayam Wuruk Kediri", "Kediri", "07:00", "22:00"],
  ["Malik Raya Kendari", "Kendari", "07:00", "22:00"],
  ["The Park Kendari", "Kendari", "07:00", "22:00"],
  ["Klatos", "Klaten", "08:00", "22:00"],
  ["Gaia Bumi Raya City", "Kubu Raya", "10:00", "22:00"],
  ["Ahmad Yani Kudus", "Kudus", "07:00", "22:00"],
  ["Lhoksumawe", "Lhokseumawe", "08:00", "22:00"],
  ["Lubuk Linggau", "Lubuklinggau", "08:00", "23:00"],
  ["Magelang", "Magelang", "07:00", "22:00"],
  ["Alauddin Makassar", "Makassar", "06:30", "22:30"],
  ["Andi Mappaodang Makassar", "Makassar", "06:30", "22:30"],
  ["Daya Makassar", "Makassar", "06:30", "22:30"],
  ["Mall Panakkukang Makassar", "Makassar", "10:00", "22:00"],
  ["Mall Ratu Indah Makassar", "Makassar", "10:00", "22:00"],
  ["Nipah Mall", "Makassar", "10:00", "22:00"],
  ["Perintis Kemerdekaan", "Makassar", "07:00", "22:00"],
  ["Pettarani Makassar", "Makassar", "06:30", "22:30"],
  ["Sultan Hasanuddin, Makassar", "Makassar", "06:30", "22:30"],
  ["Sunset Quay", "Makassar", "06:30", "22:30"],
  ["TSM Makassar", "Makassar", "10:00", "22:00"],
  ["Araya Plaza", "Malang", "07:00", "22:00"],
  ["Jl. Soekarno Hatta, Malang", "Malang", "07:00", "23:00"],
  ["Mall Olympic Garden", "Malang", "10:00", "22:00"],
  ["Plaza Begawan", "Malang", "07:00", "23:00"],
  ["Semeru", "Malang", "07:00", "22:00"],
  ["Sukun Malang", "Malang", "07:00", "22:00"],
  ["Sulfat Malang", "Malang", "07:00", "22:00"],
  ["Transmart MX Malang", "Malang", "08:00", "22:00"],
  ["Freshmart Paniki Manado", "Manado", "08:00", "22:00"],
  ["Mega Mas Manado", "Manado", "07:00", "23:00"],
  ["Sam Ratulangi Manado", "Manado", "06:30", "22:30"],
  ["Tikala Manado", "Manado", "06:30", "22:30"],
  ["Wolter Monginsidi Manado", "Manado", "06:30", "22:30"],
  ["Bandara Sultan Hasanuddin-Departure", "Maros", "05:00", "21:00"],
  ["Bung Karno, Lombok", "Mataram", "07:00", "23:00"],
  ["A.H Nasution", "Medan", "07:00", "23:00"],
  ["Adam Malik", "Medan", "07:00", "23:00"],
  ["Citraland helvetia", "Medan", "09:00", "23:00"],
  ["Delipark Medan", "Medan", "10:00", "22:00"],
  ["Iskandar Muda", "Medan", "07:00", "23:00"],
  ["Jatinangor\xA0Town Square", "Medan", "07:00", "23:00"],
  ["Mansyur Medan", "Medan", "07:00", "23:00"],
  ["Multatuli Medan", "Medan", "07:00", "23:00"],
  ["OCBC Ringroad Medan", "Medan", "07:00", "23:00"],
  ["Plaza Medan Fair", "Medan", "10:00", "22:00"],
  ["Sisingamangaraja Medan", "Medan", "08:00", "23:00"],
  ["Sun Plaza Medan", "Medan", "10:00", "22:00"],
  ["Williem Iskandar Medan", "Medan", "08:00", "23:00"],
  ["Gajah Mada Mojokerto", "Mojokerto", "06:30", "22:30"],
  ["Basko Mall Padang", "Padang", "09:00", "22:00"],
  ["Patimura Padang", "Padang", "07:00", "23:00"],
  ["Diponegoro Palangkaraya", "Palangka Raya", "07:00", "22:00"],
  ["Celentang Palembang", "Palembang", "07:00", "22:00"],
  ["Kambang Iwak Palembang", "Palembang", "07:00", "22:00"],
  ["Palembang Icon Mall", "Palembang", "10:00", "22:00"],
  ["Palembang Square Mall", "Palembang", "10:00", "22:00"],
  ["Palembang Trade Center", "Palembang", "07:00", "22:00"],
  ["Plazo Hub Palembang", "Palembang", "09:00", "21:00"],
  ["Rajawali Palembang", "Palembang", "06:30", "23:00"],
  ["Ryacudu, palembang", "Palembang", "07:00", "22:00"],
  ["Sudirman Palembang", "Palembang", "06:30", "23:00"],
  ["Vatulemo Palu", "Palu", "06:30", "22:30"],
  ["Transmart Pangkal Pinang", "Pangkal Pinang", "10:00", "22:00"],
  ["Andi Makassau Parepare", "Parepare", "07:00", "22:00"],
  ["Panglima Sudirman Pasuruan", "Pasuruan", "07:00", "22:00"],
  ["Jalan Riau Pekanbaru", "Pekanbaru", "07:00", "22:00"],
  ["Jend. Sudirman, Pekanbaru", "Pekanbaru", "07:00", "23:00"],
  ["Kaharudin Pekanbaru", "Pekanbaru", "07:00", "23:00"],
  ["Living World, Pekanbaru", "Pekanbaru", "10:00", "22:00"],
  ["Panam Pekanbaru", "Pekanbaru", "07:00", "22:00"],
  ["Suzuya Merdeka Mall, Siantar", "Pematang Siantar", "09:00", "22:00"],
  ["Ahmad Yani Pontianak", "Pontianak", "06:30", "22:30"],
  ["Gajah Mada Pontianak", "Pontianak", "07:00", "22:00"],
  ["Soekarno Hatta Probolinggo", "Probolinggo", "07:00", "22:00"],
  ["Veteran Purwakarta", "Purwakarta", "07:00", "22:00"],
  ["Sudirman Purwokerto", "Purwokerto", "07:00", "22:00"],
  ["Diponegoro Salatiga", "Salatiga", "07:00", "22:00"],
  ["Ahmad Yani Samarinda", "Samarinda", "07:00", "23:00"],
  ["Bhayangkara Samarinda", "Samarinda", "07:00", "22:00"],
  ["Big Mall", "Samarinda", "10:00", "22:00"],
  ["Bung Tomo Samarinda", "Samarinda", "07:00", "23:00"],
  ["Samarinda City Centrum", "Samarinda", "08:00", "22:00"],
  ["Anjasmoro, semarang", "Semarang", "07:00", "22:00"],
  ["Citadel Square Ngaliyan", "Semarang", "07:00", "22:00"],
  ["DP Mall, Semarang", "Semarang", "07:00", "22:00"],
  ["Gayamsari, Semarang", "Semarang", "07:00", "22:00"],
  ["Graha Rimba Semarang", "Semarang", "07:00", "23:00"],
  ["Kedungmundu Semarang", "Semarang", "07:00", "22:00"],
  ["Paragon Semarang", "Semarang", "10:00", "22:00"],
  ["Setiabudi Semarang", "Semarang", "07:00", "22:00"],
  ["Ungaran, Semarang", "Semarang", "07:00", "22:00"],
  ["Ahmad Yani Serang", "Serang", "07:00", "23:00"],
  ["Drangong Serang", "Serang", "07:00", "22:00"],
  ["Mall Of Serang", "Serang", "08:00", "22:00"],
  ["Deltasari Sidoarjo", "Sidoarjo", "06:30", "22:30"],
  ["Lippo Mall Sidoarjo", "Sidoarjo", "10:00", "22:00"],
  ["Pahlawan, Sidoarjo", "Sidoarjo", "06:30", "22:30"],
  ["Rest Area KM 754 Surabaya - Gempol", "Sidoarjo", "06:00", "22:00"],
  ["Merdeka Singkawang", "Singkawang", "07:00", "22:00"],
  ["Otista Subang", "Subang", "07:00", "22:00"],
  ["Citimall Sukabumi", "Sukabumi", "08:00", "21:00"],
  ["Siliwangi Sukabumi", "Sukabumi", "07:00", "22:00"],
  ["Pakuwon Mall Solo", "Sukoharjo", "10:00", "22:00"],
  ["The Park Solo", "Sukoharjo", "10:00", "22:00"],
  ["Ahmad Yani Surabaya", "Surabaya", "07:00", "22:00"],
  ["BG Junction Mall, Surabaya", "Surabaya", "06:30", "22:30"],
  ["Ciputra World Surabaya", "Surabaya", "10:00", "22:00"],
  ["Citraland Utara, Surabaya", "Surabaya", "07:00", "21:30"],
  ["Danau UNESA Surabaya", "Surabaya", "07:00", "22:00"],
  ["Food Junction Surabaya", "Surabaya", "10:30", "22:00"],
  ["Galaxy Mall Surabaya", "Surabaya", "07:00", "22:00"],
  ["Gubeng Siloam Surabaya", "Surabaya", "07:00", "21:00"],
  ["Gwalk, Surabaya", "Surabaya", "07:00", "22:00"],
  ["Indragiri Surabaya", "Surabaya", "06:30", "22:30"],
  ["Jalan Sulawesi", "Surabaya", "07:00", "23:00"],
  ["Merr, Surabaya", "Surabaya", "07:00", "22:00"],
  ["Mulyosari Surabaya", "Surabaya", "07:00", "22:00"],
  ["Ngagel Surabaya", "Surabaya", "07:00", "22:00"],
  ["Pakuwon City Mall, Surabaya", "Surabaya", "10:00", "22:00"],
  ["Pakuwon Mall, Surabaya", "Surabaya", "09:30", "22:00"],
  ["Plaza Surabaya", "Surabaya", "07:00", "22:00"],
  ["Raya Jemursari Surabaya", "Surabaya", "06:30", "22:30"],
  ["Royal Plaza Surabaya", "Surabaya", "10:00", "21:30"],
  ["Tunjungan Plaza 3", "Surabaya", "09:45", "22:00"],
  ["Tunjungan Plaza 6", "Surabaya", "09:45", "23:30"],
  ["Wiyung", "Surabaya", "07:00", "22:00"],
  ["Slamet Riyadi Solo", "Surakarta", "07:00", "23:00"],
  ["Solo Paragon Mall", "Surakarta", "08:00", "22:00"],
  ["Tabanan Bali", "Tabanan", "07:00", "22:00"],
  ["Bintaro Exchange", "Tangerang", "09:00", "22:00"],
  ["Bintaro Sektor 9", "Tangerang", "07:00", "23:00"],
  ["Borobudur Karawaci", "Tangerang", "07:00", "23:00"],
  ["Ciledug", "Tangerang", "06:30", "22:30"],
  ["Cipondoh", "Tangerang", "07:00", "22:00"],
  ["Cisauk", "Tangerang", "07:00", "22:00"],
  ["Citra Raya Cikupa", "Tangerang", "07:00", "22:00"],
  ["Downtown Serpong", "Tangerang", "07:00", "23:00"],
  ["Eastvara BSD", "Tangerang", "07:00", "22:00"],
  ["Imam Bonjol Karawaci", "Tangerang", "07:00", "23:00"],
  ["Jatiuwung", "Tangerang", "07:00", "22:00"],
  ["Kisamaun", "Tangerang", "07:00", "23:00"],
  ["La Vela Greenlake City", "Tangerang", "06:30", "22:00"],
  ["QBig BSD City", "Tangerang", "07:00", "22:00"],
  ["Raden Saleh Ciledug", "Tangerang", "06:30", "22:00"],
  ["SPKLU Gading Serpong", "Tangerang", "07:00", "22:00"],
  ["Sakura Square", "Tangerang", "07:00", "22:00"],
  ["Summarecon Mall Serpong", "Tangerang", "10:00", "23:00"],
  ["Supermal Karawaci", "Tangerang", "10:00", "22:00"],
  ["T2F Boarding Internasional, Soekarno Hatta", "Tangerang", "03:00", "20:00"],
  ["T3 Arrival Gate 4", "Tangerang", "06:00", "23:00"],
  ["T3 Domestic Boarding (Booth Gate 15)", "Tangerang", "03:00", "20:00"],
  ["T3 Domestic Check-In", "Tangerang", "03:00", "22:00"],
  ["T3 International Boarding Soekarno Hatta", "Tangerang", "04:00", "23:50"],
  ["T3 International Check in", "Tangerang", "04:00", "23:55"],
  ["Terminal 1B Soekarno Hatta", "Tangerang", "03:00", "21:00"],
  ["Terminal 1C Soekarno - Hatta", "Tangerang", "03:00", "21:00"],
  ["The Breeze", "Tangerang", "07:00", "22:00"],
  ["Bintaro Sektor 5", "Tangerang Selatan", "07:00", "22:30"],
  ["Ciputat", "Tangerang Selatan", "07:00", "22:00"],
  ["Cireundeu", "Tangerang Selatan", "06:30", "22:30"],
  ["Golden Vienna", "Tangerang Selatan", "07:00", "23:00"],
  ["Graha Raya", "Tangerang Selatan", "07:00", "23:00"],
  ["Living World Alam Sutera", "Tangerang Selatan", "10:00", "22:00"],
  ["Lotte Bintaro", "Tangerang Selatan", "09:00", "22:00"],
  ["Menjangan Tangerang Selatan", "Tangerang Selatan", "07:00", "23:00"],
  ["Pamulang", "Tangerang Selatan", "07:00", "23:00"],
  ["Serpong KM 8", "Tangerang Selatan", "07:00", "23:00"],
  ["Smartfren BSD", "Tangerang Selatan", "08:00", "17:00"],
  ["Superindo RE Martadinata", "Tangerang Selatan", "07:00", "21:00"],
  ["Plaza Asia Tasikmalaya", "Tasikmalaya", "10:00", "21:00"],
  ["Siliwangi Tasikmalaya", "Tasikmalaya", "07:00", "23:00"],
  ["Yogya Mitra Batik", "Tasikmalaya", "08:00", "22:00"],
  ["Yudanegara Tasikmalaya", "Tasikmalaya", "06:30", "23:00"],
  ["Tebing Tinggi", "Tebing Tinggi", "08:00", "23:00"],
  ["Tegal Plaza", "Tegal", "07:00", "22:00"],
  ["Tomohon Raya", "Tomohon", "06:30", "22:30"],
  ["Godean", "Yogyakarta", "07:00", "22:00"],
  ["Kaliurang", "Yogyakarta", "07:00", "23:00"],
  ["Kusumanegara Yogyakarta", "Yogyakarta", "07:00", "22:00"],
  ["MT Haryono Yogyakarta", "Yogyakarta", "07:00", "23:00"],
  ["Pakuwon Mall, Yogyakarta", "Yogyakarta", "10:00", "22:00"],
  ["Plaza Ambarrukmo", "Yogyakarta", "10:00", "22:00"],
  ["Seturan Yogyakarta", "Yogyakarta", "08:00", "22:00"]
];

// src/jjOutlets.ts
var JJ_OUTLET_ROWS = [
  ["Chrsoplanit Ambon", "Ambon"],
  ["Tulukabessy", "Ambon"],
  ["Gwk Bali", "Badung"],
  ["Ahmad Yani Balikpapan", "Balikpapan"],
  ["Bumi Nirwana", "Balikpapan"],
  ["Bumi Nirwana Balikpapan", "Balikpapan"],
  ["Ewalk Balikpapan", "Balikpapan"],
  ["Grand City Palladium", "Balikpapan"],
  ["Indicafe Balikpapan", "Balikpapan"],
  ["Indrakila", "Balikpapan"],
  ["Jiwa Tea Gn Bahagia", "Balikpapan"],
  ["Mulawarwan", "Balikpapan"],
  ["Ruhui Rahayu", "Balikpapan"],
  ["Sepinggan", "Balikpapan"],
  ["Soekarno Hatta Km Balikpapan", "Balikpapan"],
  ["Sungai Ampal", "Balikpapan"],
  ["Jiwa Toast Plaza Aceh Mall", "Banda Aceh"],
  ["Mr Mohd Hasan", "Banda Aceh"],
  ["Syiah Kuala", "Banda Aceh"],
  ["Diponegoro Lampung", "Bandar Lampung"],
  ["Gedong Air", "Bandar Lampung"],
  ["Jiwa Tea Antasari", "Bandar Lampung"],
  ["Kedaton", "Bandar Lampung"],
  ["Kemiling", "Bandar Lampung"],
  ["Lampung Gatot Subroto", "Bandar Lampung"],
  ["Pringsewu", "Bandar Lampung"],
  ["Raden Ajeng Kartini", "Bandar Lampung"],
  ["Sukarame", "Bandar Lampung"],
  ["Tirtayasa Campang Raya", "Bandar Lampung"],
  ["Tirtayasa Lampung", "Bandar Lampung"],
  ["Anyar Majasetra", "Bandung"],
  ["Batununggal", "Bandung"],
  ["Bec Bandung", "Bandung"],
  ["Big Cibaduyut Bandung", "Bandung"],
  ["Borma Cijerah", "Bandung"],
  ["Borma Gempol", "Bandung"],
  ["Braga", "Bandung"],
  ["Cihampelas", "Bandung"],
  ["Cimanuk", "Bandung"],
  ["Cipadung", "Bandung"],
  ["Dbotanica", "Bandung"],
  ["Dipati Ukur", "Bandung"],
  ["Festival Citylink", "Bandung"],
  ["Gastro Market", "Bandung"],
  ["Istana Plaza", "Bandung"],
  ["Jiwa Toast Joomba Paskal", "Bandung"],
  ["Jiwa Toastkota Baru Parahyangan", "Bandung"],
  ["Joomba Click Square", "Bandung"],
  ["Kartini", "Bandung"],
  ["Maranatha", "Bandung"],
  ["Mekarwangi", "Bandung"],
  ["Metro Indah Mall", "Bandung"],
  ["Pahlawan Bandung", "Bandung"],
  ["Paskal", "Bandung"],
  ["Pvj Bandung", "Bandung"],
  ["Ramayana Padalarang", "Bandung"],
  ["Rukan Soreang Bandung", "Bandung"],
  ["Ruko Akita Buah Batu", "Bandung"],
  ["Ruko Ciparay", "Bandung"],
  ["Ruko Dago", "Bandung"],
  ["Ruko Dalem Kaum", "Bandung"],
  ["Ruko Golden Square", "Bandung"],
  ["Ruko Puri Dago Arcamanik", "Bandung"],
  ["Ruko Raya Banjaran", "Bandung"],
  ["Ruko Raya Kopo", "Bandung"],
  ["Ruko Setiabudi Bandung", "Bandung"],
  ["Ruko Summarecon Bandung", "Bandung"],
  ["Ruko Ujung Berung", "Bandung"],
  ["Taman Kopo Indah", "Bandung"],
  ["Transmart Buah Batu", "Bandung"],
  ["Cimahi Cimindi", "Bandung Barat"],
  ["Permata Cimahi", "Bandung Barat"],
  ["Bangkalan Kota", "Bangkalan"],
  ["Manojaya Banjar", "Banjar"],
  ["Banjarbaru Selatan", "Banjarbaru"],
  ["Landasan Ulin Banjarbaru", "Banjarbaru"],
  ["Ruko Kevin Resort", "Banjarbaru"],
  ["Anang Adenansi", "Banjarmasin"],
  ["Banjarmasin Pramuka", "Banjarmasin"],
  ["Duta Mall Banjar", "Banjarmasin"],
  ["Hasan Basri", "Banjarmasin"],
  ["Jiwa Tea Citraland Banjarmasin", "Banjarmasin"],
  ["Pangeran Hidayatullah", "Banjarmasin"],
  ["Sei Andai", "Banjarmasin"],
  ["Trisakti Banjarmasin", "Banjarmasin"],
  ["Rita Pasaraya Isola", "Banyumas"],
  ["Wahid Hasyim", "Banyumas"],
  ["Jiwa Toast Banyuwangi", "Banyuwangi"],
  ["Rogojampi Banyuwangi", "Banyuwangi"],
  ["Ruko Ahmad Yani", "Banyuwangi"],
  ["Alalak", "Barito Kuala"],
  ["Batu Aji Batam", "Batam"],
  ["Bcs", "Batam"],
  ["Grand Batam Mall", "Batam"],
  ["Kepri Mall Batam", "Batam"],
  ["Mall Botania", "Batam"],
  ["Mega Mall Batam", "Batam"],
  ["Nagoya Hill Batam", "Batam"],
  ["One Batam Mall", "Batam"],
  ["Palm Spring", "Batam"],
  ["Panbil Mall Batam", "Batam"],
  ["Ruko Marbella", "Batam"],
  ["Tanjung Uncang", "Batam"],
  ["Tiban", "Batam"],
  ["Jatim Park", "Batu"],
  ["Bekasi Cyber Park", "Bekasi"],
  ["Bekasi Sampoerna Square", "Bekasi"],
  ["Chadstone Cikarang", "Bekasi"],
  ["Cikarang Baru Raya", "Bekasi"],
  ["Citra Grand Cibubur", "Bekasi"],
  ["Deltamas", "Bekasi"],
  ["Distric Meikarta", "Bekasi"],
  ["Dr Ratna Bekasi", "Bekasi"],
  ["Golden City", "Bekasi"],
  ["Grand Metropolitan Mall", "Bekasi"],
  ["Grand Residence Bekasi", "Bekasi"],
  ["Grand Wisata", "Bekasi"],
  ["Jatimakmur", "Bekasi"],
  ["Jatiwaringin", "Bekasi"],
  ["Jilid Summarecon Mal Bekasi", "Bekasi"],
  ["Jiwa Tea Grand Galaxy City Bekasi", "Bekasi"],
  ["Jiwa Tea La Terazza", "Bekasi"],
  ["Jiwa Toast Summarecon Mal Bekasi", "Bekasi"],
  ["Joomba Grand Icon Caman", "Bekasi"],
  ["Kalimalang", "Bekasi"],
  ["Kasuari Raya", "Bekasi"],
  ["Kemang Pratama", "Bekasi"],
  ["Kh Agus Salim", "Bekasi"],
  ["Kihajar Cikarang Utara", "Bekasi"],
  ["Lagoon Avenue", "Bekasi"],
  ["Mall Lippo Cikarang", "Bekasi"],
  ["Meikarta", "Bekasi"],
  ["Metropolitan Mall", "Bekasi"],
  ["Mutiara Gading Bekasi", "Bekasi"],
  ["Nusantara Raya", "Bekasi"],
  ["Plaza Metropolitan Tambun", "Bekasi"],
  ["Plaza Pondok Gede", "Bekasi"],
  ["Pondok Ungu Bekasi", "Bekasi"],
  ["Puri Gading Raya", "Bekasi"],
  ["Rawa Lumbu Bekasi", "Bekasi"],
  ["Raya Bintara", "Bekasi"],
  ["Regency Cibitung", "Bekasi"],
  ["Rest Area Km Cikampek", "Bekasi"],
  ["Revo Town", "Bekasi"],
  ["Rs Hosana Cikarang", "Bekasi"],
  ["Rukan Perjuangan Bekasi", "Bekasi"],
  ["Ruko Boulevard Hijau", "Bekasi"],
  ["Ruko Cikarang Central City", "Bekasi"],
  ["Ruko Jababeka", "Bekasi"],
  ["Ruko Jati Bening", "Bekasi"],
  ["Ruko Kaliabang Tengah", "Bekasi"],
  ["Ruko Karang Satria", "Bekasi"],
  ["Ruko Metland Cibitung", "Bekasi"],
  ["Ruko Taman Harapan Baru", "Bekasi"],
  ["Ruko Zamrud Mustika Jaya", "Bekasi"],
  ["Sayana Apartment", "Bekasi"],
  ["Sentra Grosir", "Bekasi"],
  ["Summarecon Crown Gading", "Bekasi"],
  ["Tarum Barat", "Bekasi"],
  ["Transpark Mall Juanda", "Bekasi"],
  ["Vasanta Innopark", "Bekasi"],
  ["Tanjung Pandan", "Belitung"],
  ["Binjai Supermall", "Binjai"],
  ["Suzuya Plaza Binjai", "Binjai"],
  ["City Mart Bitung", "Bitung"],
  ["Aeon Mall Sentul", "Bogor"],
  ["Ahmad Sobana", "Bogor"],
  ["Baranangsiang Bogor", "Bogor"],
  ["Bogor Raya Mayor Oking", "Bogor"],
  ["Bogor Selatan", "Bogor"],
  ["Canadian", "Bogor"],
  ["Cibinong Raya Bogor", "Bogor"],
  ["Cilebut Bogor", "Bogor"],
  ["Ciomas Bogor", "Bogor"],
  ["Ipb", "Bogor"],
  ["Jendral Sudirman Bogor", "Bogor"],
  ["Jiwa Toast Taman Cimanggu", "Bogor"],
  ["Kota Wisata Cibubur", "Bogor"],
  ["Letjen Ibrahim", "Bogor"],
  ["Lippo Ekalokasari", "Bogor"],
  ["Lippo Kebon Raya Bogor", "Bogor"],
  ["Lrt City Sentul", "Bogor"],
  ["Met Mall Cileungsi", "Bogor"],
  ["Nusa Indah", "Bogor"],
  ["Pahlawan Bogor", "Bogor"],
  ["Pasar Raya Parung", "Bogor"],
  ["Rukan Sentul Jungleland", "Bogor"],
  ["Ruko Cisarua Bogor", "Bogor"],
  ["Ruko Citeureup", "Bogor"],
  ["Ruko Dr Semeru", "Bogor"],
  ["Ruko Gadog Ciawi", "Bogor"],
  ["Ruko Karadenan", "Bogor"],
  ["Ruko Legenda Wisata", "Bogor"],
  ["Ruko Pasar Modern Sentraland", "Bogor"],
  ["Ruko Pasirkuda", "Bogor"],
  ["Ruko Pondok Rajeg", "Bogor"],
  ["Ruko Pondok Taman Kopi", "Bogor"],
  ["Ruko Sukahati", "Bogor"],
  ["The Village Resort Bogor", "Bogor"],
  ["Transmart Yasmin", "Bogor"],
  ["Vivo Mall Sentul", "Bogor"],
  ["Panglima Sudirman Bojonegoro", "Bojonegoro"],
  ["Supermarket Bravo Bojonegoro", "Bojonegoro"],
  ["Brebes", "Brebes"],
  ["Payakumbuh Sumbar", "Bukittinggi"],
  ["X Jiwa Toast A Yani", "Bukittinggi"],
  ["Singaraja", "Buleleng"],
  ["Juanda Ciamis", "Ciamis"],
  ["Cianjur Arif Rahman", "Cianjur"],
  ["Ruko Cianjur", "Cianjur"],
  ["Ruko Cipanas", "Cianjur"],
  ["Ruko Ciranjang", "Cianjur"],
  ["Anjasmoro Cilacap", "Cilacap"],
  ["Jend A Yani Kroya", "Cilacap"],
  ["Jendral Ahmad Yani", "Cilacap"],
  ["Katamso Cilacap", "Cilacap"],
  ["A Yani Cilegon", "Cilegon"],
  ["Cilegon Center Mall", "Cilegon"],
  ["Borma Kerkof", "Cimahi"],
  ["Cimahi Mall", "Cimahi"],
  ["Encep Kartawiria", "Cimahi"],
  ["Ciledug Cirebon", "Cirebon"],
  ["Cirebon Sutomo", "Cirebon"],
  ["Grage Mall Cirebon", "Cirebon"],
  ["Perjuangan Cirebon", "Cirebon"],
  ["Ramayana Cirebon Square", "Cirebon"],
  ["Ruko Ciremai", "Cirebon"],
  ["Stasiun Kesenden Cirebon", "Cirebon"],
  ["Sultan Agung", "Cirebon"],
  ["Sunan Kalijogo", "Demak"],
  ["Bali Dalung", "Denpasar"],
  ["Bali Plaza Renon", "Denpasar"],
  ["Patimura", "Denpasar"],
  ["Pulau Tarakan", "Denpasar"],
  ["Ruko Gatsu Barat", "Denpasar"],
  ["Ruko Raya Puputan", "Denpasar"],
  ["Tohpati Bali", "Denpasar"],
  ["Akses Ui", "Depok"],
  ["Cinere Mall", "Depok"],
  ["Dave Apartment", "Depok"],
  ["Dmall Depok", "Depok"],
  ["Gandul Depok", "Depok"],
  ["Graha Isco Sawangan", "Depok"],
  ["Grand Depok City", "Depok"],
  ["Itc Depok", "Depok"],
  ["Klinik El Raph", "Depok"],
  ["Mall Pesona Square", "Depok"],
  ["Margo City Mall", "Depok"],
  ["Muchtar Depok", "Depok"],
  ["Raya Muchtar", "Depok"],
  ["Ruko Citayam", "Depok"],
  ["Ruko Citayam Center", "Depok"],
  ["Ruko Margonda Depok", "Depok"],
  ["Ruko Meruyung", "Depok"],
  ["Ruko Permata Cimanggis", "Depok"],
  ["Ruko Raya Bogor", "Depok"],
  ["Sentosa Raya", "Depok"],
  ["Spbu Cibubur", "Depok"],
  ["The Park Sawangan", "Depok"],
  ["Tole Iskandar Depok", "Depok"],
  ["Trans Studio Mall Cibubur", "Depok"],
  ["Garut Ciledug", "Garut"],
  ["Klungkung Bali", "Gianyar"],
  ["Gto Wolter Monginsidi", "Gorontalo"],
  ["Wolter Gorontalo", "Gorontalo"],
  ["Poros Pallangga", "Gowa"],
  ["Agung Suprapto Gresik", "Gresik"],
  ["Gresik Kalimantan", "Gresik"],
  ["Gresik Raya Mutiara", "Gresik"],
  ["Gress Mall Gresik", "Gresik"],
  ["Siliwangi Jatibarang", "Indramayu"],
  ["Sudirman Indramayu", "Indramayu"],
  ["Apartemen Gading Mediterania", "Jakarta"],
  ["Apartemen Green Park View", "Jakarta"],
  ["Apartemen Kalibata City", "Jakarta"],
  ["Apartemen Laguna", "Jakarta"],
  ["Apartemen Oak Tower", "Jakarta"],
  ["Apartment Gading Nias", "Jakarta"],
  ["Arcadia Daan Mogot", "Jakarta"],
  ["Arion Mall", "Jakarta"],
  ["Asem Baris Tebet", "Jakarta"],
  ["Batu Ampar", "Jakarta"],
  ["Bli Bli Sarana Jaya", "Jakarta"],
  ["Buaran", "Jakarta"],
  ["Centro City", "Jakarta"],
  ["Chubb Square", "Jakarta"],
  ["Cikini Gold Center", "Jakarta"],
  ["Cilandak Town Square", "Jakarta"],
  ["Cipayung", "Jakarta"],
  ["Ciplaz Cengkareng", "Jakarta"],
  ["Ciplaz Klender", "Jakarta"],
  ["Darmawangsa Square", "Jakarta"],
  ["Duri Kosambi", "Jakarta"],
  ["Duta Garden", "Jakarta"],
  ["Food Plaza Pik", "Jakarta"],
  ["Food Vaganza", "Jakarta"],
  ["Fx Sudirman", "Jakarta"],
  ["Gkm Green Tower", "Jakarta"],
  ["Glodok Plaza", "Jakarta"],
  ["Gloria Suites", "Jakarta"],
  ["Graha Cijantung", "Jakarta"],
  ["Green Garden", "Jakarta"],
  ["Greenbay Apartment", "Jakarta"],
  ["Hadiah Utama", "Jakarta"],
  ["Hang Lekir", "Jakarta"],
  ["Hankam Raya", "Jakarta"],
  ["Hotel Grand Sahid Jaya", "Jakarta"],
  ["Hxc", "Jakarta"],
  ["Itc Cempaka Mas", "Jakarta"],
  ["Itc Permata Hijau", "Jakarta"],
  ["Itc Roxy", "Jakarta"],
  ["Jeruk Purut", "Jakarta"],
  ["Jiwa Tea Apartemen Menara Kebon Jeruk", "Jakarta"],
  ["Jiwa Tea Citra", "Jakarta"],
  ["Jiwa Tea Golf Island Pik", "Jakarta"],
  ["Jiwa Tea Joomba Kedoya", "Jakarta"],
  ["Jiwa Tea Joomba Plaza Semanggi", "Jakarta"],
  ["Jiwa Tea Rukan Artha Gading", "Jakarta"],
  ["Jiwa Tea Ruko Ciracas", "Jakarta"],
  ["Jiwa Toast Apartment Belmont", "Jakarta"],
  ["Jiwa Toast Jiwa Tea Itc Permata Hijau", "Jakarta"],
  ["Jiwa Toast Jiwa Tea Joomba Panjang Arteri", "Jakarta"],
  ["Jiwa Toast Pluit Selatan", "Jakarta"],
  ["Joglo", "Jakarta"],
  ["Joomba Aeon Jgc", "Jakarta"],
  ["Joomba Belagio Mall", "Jakarta"],
  ["Joomba Gedung Agd Dinkes Jkt", "Jakarta"],
  ["Joomba Lokasari Square", "Jakarta"],
  ["Joomba Metro Park", "Jakarta"],
  ["Joomba Pakubuwono Terace", "Jakarta"],
  ["Joomba Rdtx Kuningan", "Jakarta"],
  ["Joomba Smesco", "Jakarta"],
  ["Joomba Standard Chartered Tower", "Jakarta"],
  ["Kebayoran Lama", "Jakarta"],
  ["Kelapa Gading", "Jakarta"],
  ["Kemang", "Jakarta"],
  ["Kemanggisan", "Jakarta"],
  ["Kick Spot", "Jakarta"],
  ["Koja Trade Mall", "Jakarta"],
  ["Kramat Jaya Koja", "Jakarta"],
  ["Lebak Bulus", "Jakarta"],
  ["Lippo Mall Kemang", "Jakarta"],
  ["Mall Bassura", "Jakarta"],
  ["Mall Cipinang Indah", "Jakarta"],
  ["Mall Citraland Jakarta", "Jakarta"],
  ["Mall Taman Anggrek", "Jakarta"],
  ["Mangga Dua", "Jakarta"],
  ["Maple Park Apartment", "Jakarta"],
  ["Mawar Merah", "Jakarta"],
  ["Mediterania Kemayoran", "Jakarta"],
  ["Mediterania Marina Residences", "Jakarta"],
  ["Menara Bidakara", "Jakarta"],
  ["Menara Jamsostek", "Jakarta"],
  ["Meruya", "Jakarta"],
  ["Metro Atom Plaza", "Jakarta"],
  ["Muara Karang", "Jakarta"],
  ["Pademangan", "Jakarta"],
  ["Pancoran Riverside Apartment", "Jakarta"],
  ["Panjaitan", "Jakarta"],
  ["Patra Jasa", "Jakarta"],
  ["Percetakan Negara", "Jakarta"],
  ["Pgc", "Jakarta"],
  ["Plaza Bintaro", "Jakarta"],
  ["Plaza Cibubur", "Jakarta"],
  ["Plaza Kalibata", "Jakarta"],
  ["Pondok Bambu", "Jakarta"],
  ["Pondok Indah", "Jakarta"],
  ["Pondok Kelapa Town Square", "Jakarta"],
  ["Puri Mansion Apartment", "Jakarta"],
  ["Puri Parkview", "Jakarta"],
  ["Radio Dalam", "Jakarta"],
  ["Rc Veteran", "Jakarta"],
  ["Rs Husada", "Jakarta"],
  ["Ruko Kalisari", "Jakarta"],
  ["Saharjo", "Jakarta"],
  ["Salihara", "Jakarta"],
  ["Sapo Baung Kebagusan", "Jakarta"],
  ["Sarana Square", "Jakarta"],
  ["Sarinah", "Jakarta"],
  ["Season City", "Jakarta"],
  ["Slipi Jaya", "Jakarta"],
  ["Sunter", "Jakarta"],
  ["Sunter Parkview", "Jakarta"],
  ["Talavera Office Park", "Jakarta"],
  ["Taman Harapan Indah", "Jakarta"],
  ["Tamini Square", "Jakarta"],
  ["Tanah Abang", "Jakarta"],
  ["Tanjung Duren", "Jakarta"],
  ["Tanjung Mas Raya", "Jakarta"],
  ["Tb Simatupang", "Jakarta"],
  ["Transmart Cilandak", "Jakarta"],
  ["Ubm Lodan", "Jakarta"],
  ["X Jiwa Toast Jiwa Tea Joomba Gran Rubina Business Park", "Jakarta"],
  ["X Jiwa Toast Jiwa Tea Joomba Puri Indah Mall", "Jakarta"],
  ["X Jiwa Toast Joomba Sunter", "Jakarta"],
  ["X Jiwa Toast Mkg", "Jakarta"],
  ["X Mall Kota Kasablanka", "Jakarta"],
  ["X Plaza Indonesia", "Jakarta"],
  ["Brigjen Katamso", "Jakarta Barat"],
  ["Gedong Panjang", "Jakarta Barat"],
  ["Lotte Mart Taman Surya", "Jakarta Barat"],
  ["Pancoran China Town Poin Mall", "Jakarta Barat"],
  ["Ruko Taman Palem", "Jakarta Barat"],
  ["Apartemen Menteng Square", "Jakarta Pusat"],
  ["Apartemen Northland Ancol", "Jakarta Pusat"],
  ["Arandra Apartment", "Jakarta Pusat"],
  ["Gedung Pos Ibukota", "Jakarta Pusat"],
  ["Green Pramuka Square", "Jakarta Pusat"],
  ["Jiwa Tea Bendungan Hilir", "Jakarta Pusat"],
  ["Jiwa Toastthamrin City", "Jakarta Pusat"],
  ["Joomba Rs Hermina Kemayoran", "Jakarta Pusat"],
  ["Jxtaste", "Jakarta Pusat"],
  ["Mediterania Gajah Mada", "Jakarta Pusat"],
  ["Menara Astra", "Jakarta Pusat"],
  ["Menteng Huis", "Jakarta Pusat"],
  ["Plaza Atrium Senen", "Jakarta Pusat"],
  ["Raden Saleh Foodfest", "Jakarta Pusat"],
  ["Rs Abdul Rajak", "Jakarta Pusat"],
  ["Rsud Tarakan", "Jakarta Pusat"],
  ["Sudirman Park", "Jakarta Pusat"],
  ["Apart Bintaro Park View", "Jakarta Selatan"],
  ["Apartemen Apple I Jatipadang", "Jakarta Selatan"],
  ["Blok M Plaza", "Jakarta Selatan"],
  ["Equity Tower", "Jakarta Selatan"],
  ["Itc Fatmawati", "Jakarta Selatan"],
  ["Lavenue Apartemen", "Jakarta Selatan"],
  ["Mall Ambasador", "Jakarta Selatan"],
  ["Niffaro Park", "Jakarta Selatan"],
  ["One Belpark", "Jakarta Selatan"],
  ["Pejaten Village", "Jakarta Selatan"],
  ["Poin Square", "Jakarta Selatan"],
  ["Pondok Labu", "Jakarta Selatan"],
  ["Raya Tebet", "Jakarta Selatan"],
  ["Rsup Fatmawati", "Jakarta Selatan"],
  ["Ruko Ciledug", "Jakarta Selatan"],
  ["Ruko Fancy Mampang", "Jakarta Selatan"],
  ["Ruko Pejaten Raya", "Jakarta Selatan"],
  ["Senopati", "Jakarta Selatan"],
  ["Setiabudi", "Jakarta Selatan"],
  ["Telkom Landmark", "Jakarta Selatan"],
  ["Wtc Sudirman", "Jakarta Selatan"],
  ["X Gandaria City", "Jakarta Selatan"],
  ["Bandara Halim Perdana Kusuma", "Jakarta Timur"],
  ["Gading Festival", "Jakarta Timur"],
  ["Jiwa Toast Garuda Green Garden", "Jakarta Timur"],
  ["Lapangan Tembak", "Jakarta Timur"],
  ["Lippo Plaza Kramat Jati", "Jakarta Timur"],
  ["Lulu Hypermarket Cakung", "Jakarta Timur"],
  ["Pulomas Barat", "Jakarta Timur"],
  ["Ruko Jatinegara", "Jakarta Timur"],
  ["Ruko Otista Jatinegara", "Jakarta Timur"],
  ["Signature Park Grande", "Jakarta Timur"],
  ["Emporium Pluit Mall", "Jakarta Utara"],
  ["Mansion Kemayoran Jasmine", "Jakarta Utara"],
  ["Maritim Tower", "Jakarta Utara"],
  ["Pluit Village", "Jakarta Utara"],
  ["Rsud Koja", "Jakarta Utara"],
  ["Ruko La Riviera Pik", "Jakarta Utara"],
  ["Ruko Robinson", "Jakarta Utara"],
  ["Spbu Semper", "Jakarta Utara"],
  ["Adam Malik", "Jambi"],
  ["Jambi", "Jambi"],
  ["Lippo Jambi", "Jambi"],
  ["Jap Kampkei", "Jayapura"],
  ["Jember", "Jember"],
  ["Mall Lippo Plaza Jember", "Jember"],
  ["Ruko Hayam Wuruk", "Jember"],
  ["Ruko Suprapto Jember", "Jember"],
  ["Jepara", "Jepara"],
  ["Jepara Soekarno", "Jepara"],
  ["Mayong Square", "Jepara"],
  ["Jombang Ebc", "Jombang"],
  ["Linggarjati Plaza", "Jombang"],
  ["Kapten Mulyadi Karanganyar", "Karanganyar"],
  ["Balai Kiic Karawang", "Karawang"],
  ["De Keraton Karawang", "Karawang"],
  ["Hs Ronggo", "Karawang"],
  ["Ir Juanda Karawang", "Karawang"],
  ["Karawang Central Plaza", "Karawang"],
  ["Kwg Wadas", "Karawang"],
  ["Mal Cikampek", "Karawang"],
  ["Resinda Mall Park", "Karawang"],
  ["Rolling Hills", "Karawang"],
  ["Ruko The Promenade", "Karawang"],
  ["Ruko Tuparev", "Karawang"],
  ["Summarecon Karawang", "Karawang"],
  ["Dhoho Plaza Kediri", "Kediri"],
  ["Kediri Joyoboyo", "Kediri"],
  ["Kediri Town Square", "Kediri"],
  ["Pb Sudirman", "Kediri"],
  ["Baruga", "Kendari"],
  ["Martandu", "Kendari"],
  ["Mt Haryono", "Kendari"],
  ["Syech Yusuf", "Kendari"],
  ["Kopral Sayom", "Klaten"],
  ["Agil Kusumanadya", "Kudus"],
  ["Kudus Extension Mall", "Kudus"],
  ["Kudus Jepara", "Kudus"],
  ["Kudus Tirta Jaya", "Kudus"],
  ["Ruko Taman Kota Kuningan", "Kuningan"],
  ["Lamongan Kombespol", "Lamongan"],
  ["Citra Maja", "Lebak"],
  ["Multatuli Rangkasbitung", "Lebak"],
  ["Sunan Kalijaga Rangkasbitung", "Lebak"],
  ["Cokroaminoto", "Madiun"],
  ["Lawu Plaza Madiun", "Madiun"],
  ["Suncity Mall Madiun", "Madiun"],
  ["Muntilan", "Magelang"],
  ["Ruko Maris Square Magelang", "Magelang"],
  ["Tentara Pelajar Magelang", "Magelang"],
  ["Magetan", "Magetan"],
  ["Abdul Halim Majalengka", "Majalengka"],
  ["Kyai H Abdul Halim", "Majalengka"],
  ["Cendrawasih", "Makassar"],
  ["Daeng Tata Raya", "Makassar"],
  ["Grand Mall Maros", "Makassar"],
  ["Gunung Nona Makassar", "Makassar"],
  ["Hertasning Makassar", "Makassar"],
  ["Jiwa Tea Avira Hotel Panakukang", "Makassar"],
  ["Jiwa Tea Center Point Of Indonesia", "Makassar"],
  ["Jiwa Tea Pabaeng Baeng", "Makassar"],
  ["Jiwa Toast Alauddin Makassar", "Makassar"],
  ["Mall Nipah Makassar", "Makassar"],
  ["Metro Tanjung Bunga", "Makassar"],
  ["Minasaupa", "Makassar"],
  ["Nusantara", "Makassar"],
  ["Perintis Km", "Makassar"],
  ["Pettarani", "Makassar"],
  ["Tallasa City", "Makassar"],
  ["Tamalanrea", "Makassar"],
  ["Tsm Makassar", "Makassar"],
  ["X Jiwa Toast Summarecon Mutiara Makassar", "Makassar"],
  ["A Yani Ardirejo", "Malang"],
  ["Agus Salim", "Malang"],
  ["Batu Diponegoro", "Malang"],
  ["Dinoyo", "Malang"],
  ["Esberg Malang", "Malang"],
  ["Jawa Timur Park", "Malang"],
  ["Jendral Sudirman Comal", "Malang"],
  ["Jl Bogor Malang", "Malang"],
  ["Kuningan Ir H Juanda", "Malang"],
  ["Mall Olympic Garden", "Malang"],
  ["Museum Angkut", "Malang"],
  ["Perusahaan Raya", "Malang"],
  ["Ruko Dr Wahidin Lawang", "Malang"],
  ["Ruko Singosari", "Malang"],
  ["S Supriadi", "Malang"],
  ["Sarangan Malang", "Malang"],
  ["Sawojajar", "Malang"],
  ["Sengkaling Malang", "Malang"],
  ["Sulfat Malang", "Malang"],
  ["Sunan Kalijaga", "Malang"],
  ["Terusan Borobudur Malang", "Malang"],
  ["Manado Agustus", "Manado"],
  ["Maramis", "Manado"],
  ["Megamall Manado", "Manado"],
  ["Raya Tomohon", "Manado"],
  ["Sam Ratulangi", "Manado"],
  ["Transmart Grand Kawanua", "Manado"],
  ["Citilike Mataram", "Mataram"],
  ["Lombok Epicentrum", "Mataram"],
  ["Panjitilar", "Mataram"],
  ["Sriwijaya Mataram", "Mataram"],
  ["Cemara Asri", "Medan"],
  ["Centre Point Medan", "Medan"],
  ["Gagak Hitam", "Medan"],
  ["Hm Joni", "Medan"],
  ["Jatinangor Town Square", "Medan"],
  ["Jiwa Tea Jiwa Toast Hm Joni", "Medan"],
  ["Jiwa Tea Medan Selayang", "Medan"],
  ["Karya Wisata", "Medan"],
  ["Manhattan Times Square", "Medan"],
  ["Medan Aipda", "Medan"],
  ["Mega Park", "Medan"],
  ["Plaza Asia Sumedang", "Medan"],
  ["Ringroad", "Medan"],
  ["Ruko Tanjungsari", "Medan"],
  ["Sei Serayu Medan", "Medan"],
  ["Setia Budi Medan", "Medan"],
  ["Sun Plaza", "Medan"],
  ["Sutomo Tower", "Medan"],
  ["Suzuya Superstore", "Medan"],
  ["Veteran Helvetia", "Medan"],
  ["Vigo Supermarket", "Medan"],
  ["Metro Lampung", "Metro"],
  ["The Corner Airmadidi", "Minahasa Utara"],
  ["Mojokerto Sunrise Mall", "Mojokerto"],
  ["Mojopahit Mojokerto", "Mojokerto"],
  ["Dr Sutomo", "Padang"],
  ["Jiwa Tea Arau", "Padang"],
  ["Padang Batang Arau", "Padang"],
  ["Sawahan", "Padang"],
  ["Yos Sudarso Menteng", "Palangka Raya"],
  ["Angkatan", "Palembang"],
  ["Dempo", "Palembang"],
  ["Jiwa Tea Kol Hburlian", "Palembang"],
  ["Jiwa Tea Soma Veteran Palembang", "Palembang"],
  ["Kota Kisaran", "Kisaran"],
  ["Opi Mall", "Palembang"],
  ["Palembang Icon", "Palembang"],
  ["Ps Mall", "Palembang"],
  ["Ptc Mall", "Palembang"],
  ["Simpang Patal", "Palembang"],
  ["Sudirman", "Palembang"],
  ["Plp Andi Djemma", "Palopo"],
  ["Jiwa Tea Palu Grand Mall", "Palu"],
  ["Spbu Tondo", "Palu"],
  ["Zebra Raya", "Palu"],
  ["Ciekek", "Pandeglang"],
  ["Pangkal Pinang", "Pangkal Pinang"],
  ["Jiwa Toast Kh Mansyur Pasuruan", "Pasuruan"],
  ["Panglima Sudirman", "Pasuruan"],
  ["Pasuruan", "Pasuruan"],
  ["Pasuruan Diponegoro", "Pasuruan"],
  ["Taman Dayu Pasuruan", "Pasuruan"],
  ["Ahmad Yani", "Pekalongan"],
  ["Diponegoro Batang", "Pekalongan"],
  ["Kajen Raya", "Pekalongan"],
  ["Plaza Pekalongan", "Pekalongan"],
  ["Progo Pekalongan", "Pekalongan"],
  ["Sapugarut Pekalongan", "Pekalongan"],
  ["Transmart Pekalongan", "Pekalongan"],
  ["Gobah", "Pekanbaru"],
  ["Jiwa Tea Riau Pekanbaru", "Pekanbaru"],
  ["Living World Pekanbaru", "Pekanbaru"],
  ["Ska Mall Pekanbaru", "Pekanbaru"],
  ["Pematangsiantar", "Pematang Siantar"],
  ["Ponorogo City Center", "Ponorogo"],
  ["Ponorogo Diponegoro", "Ponorogo"],
  ["Komyos", "Pontianak"],
  ["Pontianak Kotabaru", "Pontianak"],
  ["Pontianak Paris", "Pontianak"],
  ["Purnama", "Pontianak"],
  ["Cokro Probolinggo", "Probolinggo"],
  ["Probolinggo Basuki Rahmad", "Probolinggo"],
  ["Ruko Kraksaan", "Probolinggo"],
  ["Purbalingga Letjen S Parman", "Purbalingga"],
  ["Purbalingga Mt Haryono", "Purbalingga"],
  ["Purwakarta Basuki Rachmat", "Purwakarta"],
  ["Veteran Purwakarta", "Purwakarta"],
  ["Dukuhwaluh", "Purwokerto"],
  ["Ovis", "Purwokerto"],
  ["Rita Supermall Purwokerto", "Purwokerto"],
  ["Riyanto", "Purwokerto"],
  ["Sokaraja", "Purwokerto"],
  ["Rest Area B", "Salatiga"],
  ["Sukowati Salatiga", "Salatiga"],
  ["Gatsu Samarinda", "Samarinda"],
  ["Grand Mahakam", "Samarinda"],
  ["Panglima Batur", "Samarinda"],
  ["Pattimura", "Samarinda"],
  ["Perum Alaya", "Samarinda"],
  ["Ruko Merak Samarinda", "Samarinda"],
  ["Ruko Wahid Hasyim Samarinda", "Samarinda"],
  ["S Parman", "Samarinda"],
  ["Samarinda Bung Tomo", "Samarinda"],
  ["Smr Cipto", "Samarinda"],
  ["Untung Suropati Samarinda", "Samarinda"],
  ["Wahid Hasyim Samarinda", "Samarinda"],
  ["Abdrmh Saleh Smg", "Semarang"],
  ["Allstay Semarang", "Semarang"],
  ["Banyu Putih", "Semarang"],
  ["Bliss Hotel", "Semarang"],
  ["Ciputra Mall Semarang", "Semarang"],
  ["Dp Mall Semarang", "Semarang"],
  ["Erlangga", "Semarang"],
  ["Flamboyan Ungaran", "Semarang"],
  ["Genuksari", "Semarang"],
  ["Graha Mandiri Semarang", "Semarang"],
  ["Imam Bonjol", "Semarang"],
  ["Jati Raya", "Semarang"],
  ["Jatisari Square", "Semarang"],
  ["Java Mall", "Semarang"],
  ["Jendral Sudirman", "Semarang"],
  ["Kedungmundu Semarang", "Semarang"],
  ["Letjend Suprapto Semarang", "Semarang"],
  ["Majapahit", "Semarang"],
  ["Menoreh Semarang", "Semarang"],
  ["Ngaliyan", "Semarang"],
  ["Paragon Semarang", "Semarang"],
  ["Rsup Dokter Kariadi Semarang", "Semarang"],
  ["Ruko De Leota", "Semarang"],
  ["Ruko Unggaran", "Semarang"],
  ["Semarang Taman Ngaliyan", "Semarang"],
  ["Semarang Tanah Mas", "Semarang"],
  ["Sim Square Telogorejo", "Semarang"],
  ["Soekarno Hatta", "Semarang"],
  ["Srondol Semarang", "Semarang"],
  ["Suprapto Semarang", "Semarang"],
  ["Taman Niaga", "Semarang"],
  ["Taman Siswa", "Semarang"],
  ["Tentrem Mall", "Semarang"],
  ["Teuku Umar Semarang", "Semarang"],
  ["Transmart Majapahit", "Semarang"],
  ["Woltermonginsidi Semarang", "Semarang"],
  ["Ayip Usman", "Serang"],
  ["Citra Land Serang", "Serang"],
  ["Ki Ajurum", "Serang"],
  ["Kitapa Serang", "Serang"],
  ["Merak Sosoro Port", "Serang"],
  ["Perumnas Cilegon", "Serang"],
  ["Ruko Modern Serang", "Serang"],
  ["Serang City", "Serang"],
  ["Amega Crown Residence", "Sidoarjo"],
  ["Gateway Sidoarjo", "Sidoarjo"],
  ["Gedangan", "Sidoarjo"],
  ["Katamso Sidoarjo", "Sidoarjo"],
  ["Lippo Plaza Sidoarjo", "Sidoarjo"],
  ["Natura Buduran", "Sidoarjo"],
  ["Pondok Jati Sidoarjo", "Sidoarjo"],
  ["Rest Area Km", "Sidoarjo"],
  ["Ruko Bligo Candi Sidoarjo", "Sidoarjo"],
  ["Ruko Tamandika", "Sidoarjo"],
  ["Transmart Sidoarjo", "Sidoarjo"],
  ["Untung Surapati", "Sidoarjo"],
  ["Wonocolo Sidoarjo", "Sidoarjo"],
  ["Jogja City Mall", "Sleman"],
  ["Seturan Yogya", "Sleman"],
  ["Sgn Gemolong", "Sragen"],
  ["Sragen Sukowati", "Sragen"],
  ["Dangdeur Subang", "Subang"],
  ["Otista Subang", "Subang"],
  ["Bhayangkara", "Sukabumi"],
  ["Pelabuhan Ratu", "Sukabumi"],
  ["Ramayana Cibadak", "Sukabumi"],
  ["Re Martadinata Sukabumi", "Sukabumi"],
  ["Ruko Cicurug", "Sukabumi"],
  ["Ruko Kosasih Sukabumi", "Sukabumi"],
  ["Hartono Mall Solo Baru", "Sukoharjo"],
  ["Letjen Sutoyo", "Sukoharjo"],
  ["Menco City Ums", "Sukoharjo"],
  ["Sukoharjo Slamet Riyadi", "Sukoharjo"],
  ["Atum Mall", "Surabaya"],
  ["Barata Jaya", "Surabaya"],
  ["Basuki Rachmat Icbc Center", "Surabaya"],
  ["Bg Junction", "Surabaya"],
  ["Bukit Golf Darmo", "Surabaya"],
  ["City Of Tomorrow", "Surabaya"],
  ["Darmo Harapan Surabaya", "Surabaya"],
  ["Dukuh Kupang", "Surabaya"],
  ["Food Junction Grand Pakuwon Surabaya", "Surabaya"],
  ["Gayungsari", "Surabaya"],
  ["Giant Express", "Surabaya"],
  ["Gunung Sari", "Surabaya"],
  ["Gwalk Surabaya", "Surabaya"],
  ["Jaksa Agung Suprapto", "Surabaya"],
  ["Jiwa Toast Sby Citraland", "Surabaya"],
  ["Kanna Stay", "Surabaya"],
  ["Karangan Surabaya", "Surabaya"],
  ["Kaza Mall", "Surabaya"],
  ["Kedung Cowek", "Surabaya"],
  ["Kemayoran Surabaya", "Surabaya"],
  ["Ketintang Madya", "Surabaya"],
  ["Klampis", "Surabaya"],
  ["Manukan", "Surabaya"],
  ["Marvellcity Mall", "Surabaya"],
  ["Menganti", "Surabaya"],
  ["Mulyosari", "Surabaya"],
  ["Nirwana Regency", "Surabaya"],
  ["Panglima Sudirman Surabaya", "Surabaya"],
  ["Plaza Surabaya", "Surabaya"],
  ["Pop Hotel Diponegoro", "Surabaya"],
  ["Pop Hotel Gubeng Surabaya", "Surabaya"],
  ["Ptc Surabaya", "Surabaya"],
  ["Ruko Palma Galeria", "Surabaya"],
  ["Ruko Rungkut", "Surabaya"],
  ["Ruko Wachid Hasyim", "Surabaya"],
  ["San Antonio", "Surabaya"],
  ["Spazio Tower Surabaya", "Surabaya"],
  ["Sun City Mall Sidoarjo", "Surabaya"],
  ["Tunjungan Plaza", "Surabaya"],
  ["Ubaya", "Surabaya"],
  ["Universitas Airlangga Surabaya", "Surabaya"],
  ["Wtc Surabaya", "Surabaya"],
  ["Zoom Smart", "Surabaya"],
  ["Banjarsari", "Surakarta"],
  ["Honggowongso", "Surakarta"],
  ["Jend Sudirman Sukoharjo", "Surakarta"],
  ["Jiwa Toast Yos Sudarso", "Surakarta"],
  ["Karanganyar", "Surakarta"],
  ["Klaten Tengah", "Surakarta"],
  ["Ngemplak", "Surakarta"],
  ["Solo Grand Mall", "Surakarta"],
  ["Solo Paragon Mall", "Surakarta"],
  ["Solo Square Mall", "Surakarta"],
  ["The Park Solo", "Surakarta"],
  ["Tabanan Bali", "Tabanan"],
  ["Alam Sutera", "Tangerang"],
  ["Apartement Aeropolis", "Tangerang"],
  ["Azores Banjarwijaya", "Tangerang"],
  ["Benton Karawaci", "Tangerang"],
  ["Bintaro Junction", "Tangerang"],
  ["Borobudur Tangerang", "Tangerang"],
  ["Cargo Bandara Jakarta", "Tangerang"],
  ["Ciater Barat", "Tangerang"],
  ["Cipondoh", "Tangerang"],
  ["Ciputat Ramayana Ciputat", "Tangerang"],
  ["Cirendeu", "Tangerang"],
  ["Evergreen Cikupa", "Tangerang"],
  ["Golden Boulevard", "Tangerang"],
  ["Greenlake City", "Tangerang"],
  ["Happy Walk Suvarna", "Tangerang"],
  ["Ir Juanda Ciputat", "Tangerang"],
  ["Jatiuwung", "Tangerang"],
  ["Joomba Aeon Bsd", "Tangerang"],
  ["Joomba Karang Tengah", "Tangerang"],
  ["Joomba Sdc", "Tangerang"],
  ["Joomba Temurasa Bsd", "Tangerang"],
  ["Joomba Wtc Mall Serpong", "Tangerang"],
  ["Karawaci", "Tangerang"],
  ["Ki Hajar Dewantara", "Tangerang"],
  ["Kuta Bumi", "Tangerang"],
  ["Mendrisio", "Tangerang"],
  ["Modernland", "Tangerang"],
  ["Mustika Tigaraksa", "Tangerang"],
  ["Palem Semi", "Tangerang"],
  ["Pamulang Permai", "Tangerang"],
  ["Pasar Lama Tangerang", "Tangerang"],
  ["Pasar Modern", "Tangerang"],
  ["Poris Indah", "Tangerang"],
  ["Puspitek Tangerang", "Tangerang"],
  ["Ramayana Ciplaz Ciledug", "Tangerang"],
  ["Raya Serang Cikupa", "Tangerang"],
  ["Raya Tiga", "Tangerang"],
  ["Rest Area Karang Tengah", "Tangerang"],
  ["Rest Area Km", "Tangerang"],
  ["Ruko Allogio", "Tangerang"],
  ["Ruko Arcadia Square", "Tangerang"],
  ["Ruko Cbd Ciledug", "Tangerang"],
  ["Ruko Frankfurt", "Tangerang"],
  ["Ruko Icon Bsd", "Tangerang"],
  ["Ruko Permata Niaga", "Tangerang"],
  ["Ruko Raden Patah", "Tangerang"],
  ["Ruko Sangiang", "Tangerang"],
  ["Ruko Sentra Benda", "Tangerang"],
  ["Sentra Kosambi", "Tangerang"],
  ["Serpong Garden", "Tangerang"],
  ["Summarecon Mall Serpong", "Tangerang"],
  ["Sunan Muria Kudus", "Tangerang"],
  ["Talaga Bestari", "Tangerang"],
  ["Taman Jajan Bintaro", "Tangerang"],
  ["Taman Kuliner Pinang", "Tangerang"],
  ["Tangcity Mall", "Tangerang"],
  ["Teras Kota", "Tangerang"],
  ["Tigaraksa", "Tangerang"],
  ["Transmart Graha Raya", "Tangerang"],
  ["Transpark Bintaro", "Tangerang"],
  ["Treeparkcity Apartement", "Tangerang"],
  ["U Cikupa", "Tangerang"],
  ["Upj", "Tangerang"],
  ["Wahid Hasyim", "Tangerang"],
  ["X Jiwa Toast Joomba Citra", "Tangerang"],
  ["Bintaro Sektor", "Tangerang Selatan"],
  ["Itc Bsd", "Tangerang Selatan"],
  ["Marchand Hype Bintaro", "Tangerang Selatan"],
  ["Pamulang", "Tangerang Selatan"],
  ["Ruko Golden Madrid Bsd", "Tangerang Selatan"],
  ["Ruko Piazza Mozia Bsd", "Tangerang Selatan"],
  ["Ruko Pondok Cabe", "Tangerang Selatan"],
  ["Ruko Regia Boulevard", "Tangerang Selatan"],
  ["Superindo Forestwalk", "Tangerang Selatan"],
  ["Di Panjaitan Tanjung Pinang", "Tanjung Pinang"],
  ["Tanjung Pinang", "Tanjung Pinang"],
  ["Jiwa Tea Tarakan Tengah", "Tarakan"],
  ["Juanda Tasikmalaya", "Tasikmalaya"],
  ["Ruko Ciawi Tasikmalaya", "Tasikmalaya"],
  ["Ruko Singaparna", "Tasikmalaya"],
  ["Ruko Yudanegara", "Tasikmalaya"],
  ["Siliwangi", "Tasikmalaya"],
  ["Transmart Tasikmalaya", "Tasikmalaya"],
  ["Pala Raya", "Tegal"],
  ["Pangeran Diponegoro", "Tegal"],
  ["Ruko Kopo", "Tegal"],
  ["Tomohon", "Tomohon"],
  ["Basuki Rachmad Tuban", "Tuban"],
  ["Jendral Sudirman Wonogiri", "Wonogiri"],
  ["Colombo", "Yogyakarta"],
  ["Jakal", "Yogyakarta"],
  ["Palagan Yogya", "Yogyakarta"],
  ["Suroto Yogyakarta", "Yogyakarta"]
];

// src/foreItemImages.ts
var FORE_ITEM_IMAGE_URLS = {
  "Aceh Gayo": "https://static.fore.coffee/product/ICED%20COD.jpg",
  "Almond Choco": "https://static.fore.coffee/product/Almond%20Chocolate.jpg",
  "Almond Choco 1L": "https://static.fore.coffee/product/Almond%20Choco%20RTD.jpg",
  "Almond Croissant": "https://static.fore.coffee/product/Almond%20Croissant%20-1.jpg",
  "Aren Latte 1L": "https://static.fore.coffee/product/Aren%20Latte%20RTD.jpg",
  "Bali Kintamani": "https://static.fore.coffee/product/ICED%20COD.jpg",
  "Banana Chocolate Cake": "https://static.fore.coffee/product/thumbbbb.jpg",
  "Beef & Omelette Toast": "https://static.fore.coffee/product/Thumbnail%20App%20SFPC.jpg",
  "Beef Mentai Sandwich": "https://static.fore.coffee/product/Creamy%20Beef%20Mentai%20Sandwich.png",
  "Berry Manuka Americano": "https://static.fore.coffee/product/Berry%20Manuka%20Americano%20(3)_a4e1aabba77bdfa8.jpg",
  "Blueberry Cheese Muffin": "https://static.fore.coffee/product/Blueberry%20Cheese%20Muffin.png",
  "Bumi Latte 1L": "https://static.fore.coffee/product/Bumi%20Latte%20RTD.jpg",
  "Butter Croissant": "https://static.fore.coffee/product/Butter%20Croissant%20_-80.jpg",
  "Buttercream Tiramisu Latte": "https://static.fore.coffee/product/Buttercream%20Tiramisu%20Latte4.jpg",
  "Butterscotch Milk Crumble": "https://static.fore.coffee/product/butterscotchmilkcrumble.jpg",
  "Butterscotch Sea Salt Latte 1L": "https://static.fore.coffee/product/BSL%20RTD.jpg",
  "Caf\xE9 Latte": "https://static.fore.coffee/product/Cafe\u0301%20Latte.jpg",
  "Caf\xE9 Latte 1L": "https://static.fore.coffee/product/Cafe%20Latte%20RTD.jpg",
  Cappuccino: "https://static.fore.coffee/product/Cappuccino3.jpg",
  "Caramel Praline Coffee Ice Blended": "https://static.fore.coffee/product/Caramel%20Praline%20Coffee%20Ice%20Blended.jpg",
  "Caramel Praline Macchiato": "https://static.fore.coffee/product/Caramel-Praline-Macchiato-new.jpg",
  "Caramel Praline Macchiato 1L": "https://static.fore.coffee/product/Caramel%20Praline%20RTD.jpg",
  "Cheesy Tuna Sandwich": "https://static.fore.coffee/product/Cheesy%20Tuna%20Sandwich.png",
  "Chicken Teriyaki Sandwich": "https://static.fore.coffee/product/Chicken%20Teriyaki%20Sandwich.png",
  "Choco Caramel Cloud": "https://static.fore.coffee/product/chococaramelcloud.jpg",
  "Choco Cookie Shake": "https://static.fore.coffee/product/chococookieshake.jpg",
  "Choco Melt Muffin": "https://static.fore.coffee/product/Choco%20Melt%20Muffin.png",
  "Chocolate Ice Blended": "https://static.fore.coffee/product/Chocolate%20Ice%20Blended.jpg",
  "Classic Milo": "https://static.fore.coffee/product/Iced%20Milo.jpg",
  "Coco Peach Fusion": "https://static.fore.coffee/product/Coco%20Peach%20Fusion%20(1).jpg",
  "Coco Peach Fusion 1L": "https://static.fore.coffee/product/Coco%20Peach%20RTD.jpg",
  "Dark Chocolate": "https://static.fore.coffee/product/Dark%20Chocolate.jpg",
  "Dark Chocolate 1L": "https://static.fore.coffee/product/Dark%20Choco%20RTD.jpg",
  "Dirty Matchapresso": "https://static.fore.coffee/product/Dirty-Matchapresso-ID.jpg",
  "Double Iced Shaken Latte": "https://static.fore.coffee/product/Double-Iced-Shaken-Latte-new.jpg",
  "English Breakfast": "https://static.fore.coffee/product/English%20Breakfast.jpg",
  Espresso: "https://static.fore.coffee/product/Espresso.jpg",
  "Green Tea Jasmine": "https://static.fore.coffee/product/Green%20Tea%20Jasmine.jpg",
  "Green Tea Mint": "https://static.fore.coffee/product/Green%20Tea%20Mint.jpg",
  "Hibiscus Lychee Peach Yakult": "https://static.fore.coffee/product/Hibiscus%20Lychee%20Peach%20Yakult.jpg",
  "Iced Americano": "https://static.fore.coffee/product/Americano_d2f74d6c7ac0ab23.jpg",
  "Iced Aren Latte": "https://static.fore.coffee/product/Aren%20Latte%20(2)_51388f31029c0d62.jpg",
  "Iced Bumi Latte": "https://static.fore.coffee/product/Bumi%20Latte.jpg",
  "Iced Buttercream Latte": "https://static.fore.coffee/product/Buttercream%20Latte.jpg",
  "Iced Butterscotch Sea Salt Latte": "https://static.fore.coffee/product/Butterscotch%20Sea%20Salt%20Latte%20(1)_262262ff2c572d6c.jpg",
  "Iced Kopi Dari Tani": "https://static.fore.coffee/product/Kopi%20dari%20Tani%20(1)_2e9fe40458d1c442.jpg",
  "Iced Pandan Latte": "https://static.fore.coffee/product/Pandan%20Latte.jpg",
  "Kopi Dari Tani 1L": "https://static.fore.coffee/product/Kopi%20Dari%20Tani%20RTD%20(1).jpg",
  "Kouign-Amann": "https://static.fore.coffee/product/Kouign%20amann-.jpg",
  "Malty Latte": "https://static.fore.coffee/product/Malty%20Latte%20(1).jpg",
  "Manuka Americano": "https://static.fore.coffee/product/Manuka-Americano-New.jpg",
  "Matcha Butter Salt Cream": "https://static.fore.coffee/product/Matcha-Buttersalt-Cream-ID.jpg",
  "Matcha Green Tea": "https://static.fore.coffee/product/Matcha%20Latte.jpg",
  "Matcha Green Tea 1L": "https://static.fore.coffee/product/Matcha%20Latte%20RTD.jpg",
  "Matcha Ice Blended": "https://static.fore.coffee/product/Matcha%20Ice%20Blended.jpg",
  "Mushroom Truffle Sandwich": "https://static.fore.coffee/product/mushroomsandwich.jpg",
  "Nutty Oat Latte": "https://static.fore.coffee/product/Nutty%20Oat%20Latte.jpg",
  "Nutty Oat Latte 1L": "https://static.fore.coffee/product/Nutty%20Oat%20Latte%20RTD.jpg",
  "Pain au Chocolat": "https://static.fore.coffee/product/painauchocolat2403.jpg",
  "Pandan Latte 1L": "https://static.fore.coffee/product/Pandan%20Latte%20RTD.jpg",
  "Pure Chamomile": "https://static.fore.coffee/product/Pure%20Chamomile.jpg",
  "Roll Cake Cheese Pandan": "https://static.fore.coffee/product/Pandan-Roll-Cake-ID.jpg",
  "Roll Cake Mocha": "https://static.fore.coffee/product/Moccha-Roll-Cake-ID.jpg",
  "Roll Cake Peanut Butter & Jam": "https://static.fore.coffee/product/PBnJ-Roll-Cake-ID.jpg",
  "Salted Spanish Latte": "https://static.fore.coffee/product/Salted%20Spanish%20Latte_Iced_380904e2fbbbc1d3.jpg",
  "Salted Spanish Latte 1L": "https://static.fore.coffee/product/Salted%20Spanish%20Latte_RTD_98192c7d0a4b586a.jpg",
  "Smoked Beef & Cheese Sandwich": "https://static.fore.coffee/product/Smoked%20Beef%20&%20Cheese%20Sandwich.png",
  Starrycano: "https://static.fore.coffee/product/Starrycano%20(1).jpg",
  "Strawberry Ice Blended": "https://static.fore.coffee/product/Strawberry%20Ice%20Blended.jpg",
  "Sunny Citrus Jasmine": "https://static.fore.coffee/product/Sunny%20Citrus%20Jasmine.jpg",
  "Sunrise Mont-Black": "https://static.fore.coffee/product/Thumbnail_%20_Sunrise%20Mont%20Black%20_59029950248262a7.jpg",
  "Toraja Sapan": "https://static.fore.coffee/product/ICED%20COD.jpg",
  "Triple Cheese Danish": "https://static.fore.coffee/product/Triple%20Cheese%20Danish.jpg",
  "Triple Peach Americano": "https://static.fore.coffee/product/Triple-Peach-Americano-New.jpg",
  "Vanilla O' Crumbs": "https://static.fore.coffee/product/vanillaocrumbs.jpg",
  "Pandan Cloud Macchiato": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/ccb79bba-3087-4e5a-89a8-ccaba215d25c_menu-item-image_1679018996545.jpg",
  "Coconut Crunch Latte": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/deea43a1-92a5-44ef-b737-8cc4e5053b22_menu-item-image_1679019002633.jpg",
  "Crunchy Cereal Latte": "https://static.fore.coffee/product/Crunchy%20Cereal%20Latte_Hot_207aee95a9479e5d.jpg",
  "Crunchy Cereal Latte 1L": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/e0abc510-dac8-469f-a0b6-521c49bee5da_menu-item-image_1685328644688.jpg",
  "Golden Sweet Kurma": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/5ba43a87-afa3-42fe-ade3-731e96ada453_menu-item-image_1678872301050.jpg",
  "Cempedak Cake": "https://static.fore.coffee/product/cempedak-80.jpg",
  "Klapertart Croissant": "https://static.fore.coffee/product/klapetart%20Thumbnail.png",
  "Pain au Tiramisu": "https://static.fore.coffee/product/Pain%20au%20Tiramisu.png",
  "Cakalang Quiche": "https://static.fore.coffee/product/Cakalang%20Quiche.png"
};

// src/kkItemImages.ts
var KK_ITEM_IMAGE_URLS = {
  "Adam Ayam Toast": "https://cdn.kopikenangan.com/public/79146711-94ca-c5cf-8b18-11205acac4b7",
  Americano: "https://cdn.kopikenangan.com/public/36155ddd-784d-a7d9-4d02-13d596417078",
  "Avocado Caramel": "https://cdn.kopikenangan.com/public/b5179af7-1dd7-aa4e-09f6-e1a1c8295602",
  "Avocado Coffee": "https://cdn.kopikenangan.com/public/24081765-c705-34a8-eccb-ebccf7f7ae5a",
  "Avocado Milk": "https://cdn.kopikenangan.com/public/9f2e7aa5-3c8a-24cf-5944-84a5cc8d4cc8",
  "Bambang Choco Cheese Toast": "https://cdn.kopikenangan.com/public/bccc5e24-0e25-1a67-1361-5b22783c1833",
  "Banana Americano": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/c0442198-2f86-4d81-9a55-9aaf35019b92",
  "Bananachoco Soft Baked Cookie": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/05eb553f-d71c-4fef-aa17-d21c58d62ff1",
  "Beef & Cheese Jalape\xF1o Bagel": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/f5239e58-8fa7-4eac-84d9-3c66b8cd059e",
  "Butterscotch Aren Latte": "https://cdn.kopikenangan.com/public/a1cb7272-f6e2-bb69-950d-59bc87515fd2",
  "Butterscotch Kenangan Frappe": "https://cdn.kopikenangan.com/public/36ac278e-5212-00b3-ce73-e347a88b0372",
  "Butterscotch Sea Salt Crumble": "https://cdn.kopikenangan.com/public/032d2ddc-8df7-6d63-4101-1ccb50298085",
  "Butterscotch Sea Salt Latte": "https://cdn.kopikenangan.com/public/e72f731f-d24e-7fed-372b-86eb398a0d22",
  Cappuccino: "https://cdn.kopikenangan.com/public/8a0d42d0-4801-ca84-48e9-7b434b22aee4",
  "Caramel Dutch Choco": "https://cdn.kopikenangan.com/public/c241a3f5-7e20-25be-a067-76170345d684",
  "Caramel Latte": "https://cdn.kopikenangan.com/public/630c892e-17a7-0d8c-301f-9e2d33bf1de8",
  "Caramel Macchiato": "https://cdn.kopikenangan.com/public/821509a2-815f-3349-896c-9d15f787ab37",
  "Choco Peanut Butter Panini": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/ebb8c338-239c-4fa8-ab74-0ce949897828",
  "Chocolate Choux Puff": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/207e4c8e-2d59-4bdd-8c15-a5c4176dce1a",
  "Chocolate Croissant": "https://cdn.kopikenangan.com/public/c1f26135-eacc-4eca-0444-8356c507e0db",
  "Chocolate Donut": "https://cdn.kopikenangan.com/public/6eb95cd8-4dc2-2f07-c77b-78a5789f1c89",
  "Classic Peanut Butter Panini": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/897b3ee2-0ee9-4a10-84b7-6ad64ccc3fcb",
  "Creamy Aren Latte": "https://cdn.kopikenangan.com/public/34ac251c-14e6-44b7-d2b9-b4c63f6e2136",
  "Double Choco Bagel": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/63681082-b5b6-4943-b58b-96c6b8c64734",
  "Dua Shot Iced Shaken": "https://cdn.kopikenangan.com/public/82e14825-c028-65d6-0c70-c352639bcf23",
  "Dua Shot OG Aren": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/7c81b141-162c-4d41-8285-674283926e56",
  "Dutch Choco Kenangan Frappe": "https://cdn.kopikenangan.com/public/0bf0ec79-18a9-414f-4b7e-e50b940495bf",
  "Dutch Chocolate": "https://cdn.kopikenangan.com/public/e7dfc639-f112-28b7-4cff-8e1cda6f82b5",
  "Hazelnut Choco Milk Tea": "https://cdn.kopikenangan.com/public/9766bcc9-55b8-aa14-2a02-6c94e24ddaf4",
  "Hazelnut Dutch Choco": "https://cdn.kopikenangan.com/public/d1e575af-ee5a-bbf7-0e41-915c0e5f93d6",
  "Hazelnut Latte": "https://cdn.kopikenangan.com/public/5ac8e750-455e-dcf6-a4e4-5fb398bb25bb",
  "Kenangan Milk Tea": "https://cdn.kopikenangan.com/public/5a15d4ef-582c-1391-5e58-e523d6b87398",
  "Kopi Kenangan Mantan": "https://cdn.kopikenangan.com/public/da484154-47b1-a756-54a4-8b3490fb0eae",
  "Kopi Kenangan Mantan Frappe": "https://cdn.kopikenangan.com/public/18899b9c-b242-468f-1839-c096e27b0225",
  "Kopi Susu Black Aren": "https://cdn.kopikenangan.com/public/2ba99b9b-7912-397a-9fea-a21d4073a197",
  "Korean Banana Latte": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/abf8f929-2d72-42ef-a05d-ebeadec7bb75",
  Latte: "https://cdn.kopikenangan.com/public/7b33aac1-3e8a-f15d-bb58-158692adf173",
  "Lemon Black Tea": "https://cdn.kopikenangan.com/public/3be29e5b-7a9d-8cb5-1d97-9667d92378f9",
  "Light Americano": "https://cdn.kopikenangan.com/public/36155ddd-784d-a7d9-4d02-13d596417078",
  "Light Kopi Kenangan Mantan": "https://cdn.kopikenangan.com/public/da484154-47b1-a756-54a4-8b3490fb0eae",
  "Matcha Espresso": "https://cdn.kopikenangan.com/public/20738f57-23ed-ea72-85f3-cdd8bc468352",
  "Matcha Kenangan Frappe": "https://cdn.kopikenangan.com/public/f3c9aacf-fbae-370a-082d-9e719e4909e7",
  "Matcha Latte": "https://cdn.kopikenangan.com/public/97f5cfe8-ad68-1598-9430-1b5f732deedc",
  "Milk Oreo Crumble": "https://cdn.kopikenangan.com/public/d27c63d0-4931-60fd-5eec-0963bdf095fc",
  "Milo Dinosaurus": "https://cdn.kopikenangan.com/public/658f1737-546d-133b-ac36-aea2f524920c",
  "Mocha Latte": "https://cdn.kopikenangan.com/public/92fe7698-7b99-9b4b-39db-8b01557fecb3",
  "OG Aren Speculoos Latte": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/10c984f9-994b-4d97-8e29-164354598e22",
  "OG Thai Tea": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/4f6889ec-6103-4fa0-a447-b7b3ee2742c9",
  "Oatmeal Raisin Soft Baked Cookie": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/bf2761e1-0e2f-4e6d-9fd6-3c573c1648c9",
  "Oatside Kopi Kenangan Mantan": "https://cdn.kopikenangan.com/public/c651acb8-3df7-7b75-45e2-f207926d863a",
  "Oatside Latte": "https://cdn.kopikenangan.com/public/4890326b-b307-b2f8-a6f1-1a6ae4b15804",
  "Oatside Matcha Latte": "https://cdn.kopikenangan.com/public/d048cf0f-ed3f-8b76-26b0-75f651fe5dc7",
  "Oreo Shake": "https://cdn.kopikenangan.com/public/8c0d86d6-3c45-8c5e-4679-ae4f6d935583",
  "Pistachio Aren Latte": "https://cdn.kopikenangan.com/public/392219eb-08e1-daf9-69d6-a12a8242e5be",
  "Raspberry Hibiscus": "https://cdn.kopikenangan.com/public/615287c4-c7a7-272c-c38e-df0c89886391",
  "Roti Coklat Klasik": "https://cdn.kopikenangan.com/public/b10ffd87-6f6e-fb75-8a37-2b1e993bdc8a",
  "Roti Keju Manis": "https://cdn.kopikenangan.com/public/682e9719-e692-1872-c174-d634a34ff67d",
  "Spanish Latte": "https://cdn.kopikenangan.com/public/e3aa23b8-278d-54a0-0769-0de6e82b4d60",
  "Strawberry Choux Puff": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/573912ec-701c-4e99-802e-affd7eef6e9b",
  "Strawberry Peanut Butter Panini": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/1818734e-23b9-4404-99b1-2667d706981b",
  "Sugar Donut": "https://cdn.kopikenangan.com/public/8ee8824b-5f64-470c-57aa-d6b81a7ba9f1",
  "Susu Grass Jelly": "https://cdn.kopikenangan.com/public/9717e724-83d5-7c5f-55b9-efbb1b2a7864",
  "Sweet Honey Soft Baked Cookie": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/690b5282-8bfe-4066-b34e-8091c54e7914",
  "Taro Cloud Latte": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/73af63fc-8f5c-48c0-aece-da0307e77af8",
  "Triple Cheese Bagel": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/186b5436-c2a5-4b4e-bef4-319943616c12",
  "Vanilla Choux Puff": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/856c89ab-af73-4fd8-a990-58013c896c6c",
  "Vanilla Kenangan Frappe": "https://cdn.kopikenangan.com/public/839fa121-427c-110e-6550-479d604d1f2d",
  "Vanilla Latte": "https://cdn.kopikenangan.com/public/6831574a-3d7f-d543-9a0c-bd68e7dcb54a",
  "Wahyu Sapi Toast": "https://cdn.kopikenangan.com/public/9844851e-1ef8-dc73-309f-24bad50dffab",
  "Kopi Kelapa": "https://cnc-magazine.oramiland.com/parenting/images/Kopi_Kelapa.width-800.format-webp.webp",
  "Cafe Malt Latte": "https://cdn.kopikenangan.com/public/4c582a52-fbc8-2d9e-0007-f6a1c0b5fed6",
  "Marie Regal Latte": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/26abb2c0-2be7-4533-a7ca-e83d8d9a707e_Go-Biz_20260203_113326.jpeg?auto=format",
  "Kopi Kenangan Mantan with Sultan Boba": "https://radartasikmalaya.tv/wp-content/uploads/2023/06/Screenshot-2023-06-21-215128.png",
  "Susu Sultan Boba Gula Aren": "https://d2v6npc8wmnkqk.cloudfront.net/storage/tinymce/HuYrELWDSQxU1BdYnRVVwYi2U3reLRTvWdoR2As5.webp",
  "Kenangan Milk Tea with Sultan Boba": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/3f13cb35-8d95-4a20-b9a3-62714839e1f9_brand-image_1655435040879.jpg",
  "Cokelat Salted Caramel with Sultan Boba": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/a509a669-fe0e-4fa8-91e6-d9f45bdf2eb1_Go-Biz_20211216_163557.jpeg",
  "Mocha Latte with Sultan Boba": "https://www.pastrynbakery.com/images/kopi-kenangan-sultan-bobajpg-20211227021741.jpg",
  "Taro Milk": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/42872f57-1aca-4a74-b916-196368a28f8c_Taro-latte.jpg?auto=format",
  "Taro Cloud Matcha": "https://a.mktgcdn.com/p/KT5ydV3SgUh0jAuddwmvPfWr_2BsMAOFYpvhb4pr9hs/1024x768.jpg",
  "100% Cokelat": "https://itin-dev.wanderlogstatic.com/freeImage/kaPVhCjh8RM3YDYg4XklGJSFO8pWNWTO",
  "Banana Choco": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/27177d96-eab5-49bf-a63b-11fc2b84f755_Go-Biz_20230405_150006.jpeg",
  "OG Aren Milky Speculoos": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/4cc61a00-5d1c-483a-8711-763345a43cb5_Go-Biz_20250817_181952.jpeg?auto=format",
  "Fresh Lemonade": "https://cdn.kopikenangan.com/public/a68ad5fc-839b-e7b4-c502-8535f7e76e55",
  "Thai Tea Loaded": "https://food-cms.grab.com/compressed_webp/items/IDITE20260504023427013103/detail/a874415f_2101e81a7c0f32a.webp",
  "Seliter Kenangan \u2014 Kopi Kenangan Mantan": "https://asset-2.tstatic.net/travel/foto/bank/images/kopi-kenangan.jpg",
  "Seliter Kenangan \u2014 Caramel Macchiato": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/25751052-23e7-4a9d-991c-7925d9ea0b82_Go-Biz_20220312_105840.jpeg",
  "Seliter Kenangan \u2014 Americano": "https://kopikenangan.menumakanan.com/img/seliter-kenangan-americano.png",
  "Seliter Kenangan \u2014 Latte": "https://cdn-brilio-net.akamaized.net/news/2020/11/25/196129/1358824-tren-minum-kopi-literan.jpg",
  "Seliter Kenangan \u2014 Thai Tea": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/faa3a7dd-946e-4620-96d7-38bc21ead01b_menu-item-image_1694494977647.jpg",
  "Roti Srikaya": "https://i.postimg.cc/bYt6HxBg/image.png",
  "Butter Croissant": "https://cdn.kopikenangan.com/public/c45258b8-74b3-fb41-090d-b9f3a58cc343",
  "Donut Almond": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/aa98d950-557e-4371-b6f9-8b278ac77c56_gobiz-dashboard-image_1742438124634.jpg",
  "Salt Bread Original": "https://cdn.kopikenangan.com/ID/release/pub/kk-api-management/product/f19ebfd0-7c6f-437a-bcc0-7f74f6925058?",
  "Salt Bread Choco Butter": "https://jasdor-kopi.netlify.app/images/kopi-kenangan/Salt%20Bread%20Choco%20Butter.png",
  "Choco Chip Cookies": "https://media-cdn.yummyadvisor.com/store/4d3f240a-4f01-4ee9-bdff-afe13095f972.jpg?x-oss-process=style/type_15",
  "Friend Chip Cookie": "https://cdn.kopikenangan.com/public/bf62a77f-41cf-babb-97e1-4dfc6a889487",
  "Sandwich Smoked Beef and Cheese": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/c662fc34-5142-4025-90b3-b73d81259ae7_300fe155-f762-4487-9ee6-c10ee4e2440d_Sandwich.jpeg?auto=format"
};

// src/jjItemImages.ts
var JJ_ITEM_IMAGE_URLS = {
  "1 Liter Americano": "https://www.jiwagroup.com/media/shop/item-1625027528Americano-(1).jpg",
  "1 Liter Caramel Latte": "https://www.jiwagroup.com/media/shop/item-16262455601LITER_CARAMELLATTE.jpg",
  "1 Liter Kopi Milo": "https://www.jiwagroup.com/media/shop/item-16262453441LITER_KOPIMILO.jpg",
  "1 Liter Kopi Susu": "https://www.jiwagroup.com/media/shop/item-16250274581-LITER-KOPI-SUSU-.jpg",
  "1 Liter Latte": "https://www.jiwagroup.com/media/shop/item-16250275511-LITER-LATTE-.jpg",
  "1 Liter Soklat": "https://www.jiwagroup.com/media/shop/item-1625027420Soklat-(1).jpg",
  "1 Liter Vanilla Latte": "https://www.jiwagroup.com/media/shop/item-16262449211LITER_VANILLALATTE.jpg",
  "Es Kopi Susu": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/ac5a2e94-2031-4343-ae7b-a3f0ca14f3c1_menu-item-image_1668345732918.jpg",
  Latte: "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/43622366-2167-4a24-81fb-38af30c8da02_menu-item-image_1656989369749.jpg",
  "Kopi Milo": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/a5217955-bc9a-48b8-b500-146440b6e217_menu-item-image_1691942365846.jpg",
  "Kopi Pokat": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/b83a45e4-464f-4eae-9b04-b640111b85b4_6d2319af-1d5b-4a49-b5fb-d9f3f21cda4e_master-menu-item-image_1576481228282.jpg",
  "Es Susu Matcha": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/fee50b75-1065-4e3a-9369-f95ef9926e07_menu-item-image_1691942354622.jpg",
  Americano: "https://janjijiwa.menumakanan.com/img/americano.png",
  "Caramel Latte": "https://janjijiwa.menumakanan.com/img/caramellatte.png",
  "Hazelnut Latte": "https://janjijiwa.menumakanan.com/img/hazelnut-latte.png",
  "Vanilla Latte": "https://janjijiwa.menumakanan.com/img/vanilla-latte.png",
  "Caramel Macchiato": "https://janjijiwa.menumakanan.com/img/caramel-macchiato.png",
  "Hazelnut Choco": "https://janjijiwa.menumakanan.com/img/hazelnut-choco.png",
  Soklat: "https://janjijiwa.menumakanan.com/img/classic-chocolate.png",
  "Kopi Milo Macchiato": "https://janjijiwa.menumakanan.com/img/milo-mocha-macchiato.png",
  "Spicy Bulgogi Toast": "https://janjijiwa.menumakanan.com/img/spicy-bulgogi.png",
  "Beef Truffle Mayo Toast": "https://janjijiwa.menumakanan.com/img/beef-truffle-mayo.png",
  "Smoked Beef and Cheese Toast": "https://janjijiwa.menumakanan.com/img/smoked-beef-n-cheese.png",
  "Egg and Cheese Toast": "https://janjijiwa.menumakanan.com/img/egg-n-cheese.png",
  "Crispy Chicken Mentai Toast": "https://janjijiwa.menumakanan.com/img/crispy-chicken-mentai.png",
  "Cheezy Crispy Chicken Mentai Toast": "https://janjijiwa.menumakanan.com/img/cheezy-crispy-chicken-mentai.png",
  "Crunchy Choco Toast": "https://janjijiwa.menumakanan.com/img/crunchy-choco.png",
  "Es Kopi Hitam": "https://km.onlenkan.com/app/uploads/barang/B.png",
  "Kopi Hitam Manis": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/6851e9bf-735d-4c0e-a95c-f9193a2f4ef2_796582c0-dd9f-406d-92e2-21267760c302_master-menu-item-image_1576481238875.jpg",
  "Kopi Dolce": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/2867c84a-b9a6-4739-bc8e-bdb3a777400c_menu-item-image_1637032825785.jpg?resize=728%2C500",
  "Kopi Pandan": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/4ff7fc98-de00-4822-a94f-5bd4776d9ac6_menu-item-image_1637040763693.jpg?resize=728%2C500",
  "Kopi Soklat": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/9d9916c3-5495-4a8e-a088-bc0441e18088_menu-item-image_1691942389203.jpg",
  "Kopi Susu Arome": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/9c0bbc06-0c71-474a-9ca2-4190de23ee11_menu-item-image_1637033125337.jpg?resize=728%2C500",
  "Caramel Creamy": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/46c0091c-1546-4b48-acf9-75eb1ea5e9a5_menu-item-image_1637035380571.jpg?resize=728%2C500",
  "Hazelnut Mocha": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/52952b04-f72c-4d53-a142-fe8b938f02d0_menu-item-image_1638428312873.jpg",
  "Coco Creamy Latte": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/38f7ca4c-aa47-44ef-bbdc-2cd9ec84b047_menu-item-image_1656987331337.jpg",
  "Java Caramel with OREO": "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/82/MTA-10553021/kopi_janji_jiwa_java_caramel_with_oreo_full02_g46yccdb.jpg",
  "Es Koplo": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/69c15501-6f07-4390-aea1-2703481e1720_menu-item-image_1691942478662.jpg",
  "Soy Coffee Latte": "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/106/MTA-4849954/kopi_janji_jiwa_soy_coffee_latte_full02_gau9rmpw.jpg",
  "Cold Brew": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/775deddb-f24c-4d43-b011-7b9c626c5a1f_menu-item-image_1656986847578.jpg",
  "Sweetened Cold Brew": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/d1af308a-c0f7-46af-bd4d-c748799ca2f9_menu-item-image_1637058600654.jpg",
  "Cold Brew Cr\xE8me Macchiato": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/585e756c-b678-4138-94d3-14a3c37d15b7_menu-item-image_1656989632250.jpg",
  "Salted Caramel Macchiato": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/e9380995-7a3f-4499-bb69-67a9383f932e_menu-item-image_1692327779254.jpg",
  "Milo Macchiato": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/caa837a1-475a-467b-aa5a-2d5916b90531_menu-item-image_1656987248646.jpg",
  "Susu Arome Regal": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/7747eec9-e84d-4de7-9484-ed379e31250a_menu-item-image_1637050637914.jpg?resize=728%2C500",
  "Susu Cincau": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/4065a6ed-99d2-4207-a240-dae7dea5684f_menu-item-image_1637048803791.jpg?resize=728%2C500",
  "Susu Kopi Jelly": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/e84d799a-eaa1-4bc8-a8e1-4bdf9e84b063_menu-item-image_1668346304239.jpg",
  Caramelo: "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/9fdc6c42-cd9b-4a9a-bdc7-f34724d9e802_menu-item-image_1691948854258.jpg",
  "Cookies n Cream with OREO": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/1b5334aa-a8cc-4f8e-994d-a281bef5c3bc_menu-item-image_1668346256568.jpg",
  "Berry Caramel with OREO": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/6bede70c-09db-4e08-af46-6d59ecb7ac61_menu-item-image_1679038267224.jpg",
  "Dirty Matcha Regal": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/3fcf1176-2df6-479e-a006-e31d95e5cb6b_menu-item-image_1622800551079.jpg",
  "Sweet Hazelnut Matcha": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/477569c4-9886-466e-99b1-7bea5cc8311b_menu-item-image_1637045016271.jpg?resize=728%2C500",
  Sugem: "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/be18c022-147d-406a-b438-0e41cd41aad4_menu-item-image_1686127975708.jpg",
  "Soklat Berry": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/bef6c5d6-9682-46b1-9a69-4cf2b38a6178_menu-item-image_1642743232580.jpg?resize=728%2C500",
  "Soya Pandan": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/7a461a3c-b054-4ab4-9c43-4000e63d1274_Go-Biz_20210617_141129.jpeg?auto=format",
  "Soy Matcha Latte": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/23de89a2-2708-48f7-8431-40203c687164_cd2d5633-9c2d-45de-8c61-acd7a34e0a32_master-menu-item-image_1587575881151.jpg",
  "Earl Grey": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/95eb64af-0588-430d-a1c0-c47602c41fd2_menu-item-image_1680251368488.jpg",
  "Teh Cincau Pandan": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/ebbf8b48-0349-4890-9084-83c75bbef243_menu-item-image_1637051247618.jpg",
  "Teh Dolce": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/ef80fc51-0d33-4c9f-a665-e5bed25f239d_menu-item-image_1656987073910.jpg",
  "Brown Sugar Milk Tea With Cincau": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/362db0d1-61f8-44ed-a08a-d92280cffdbc_menu-item-image_1637050966186.jpg",
  "Brown Sugar Milk Tea With Coffee Jelly": "https://www.jagel.id/api/listimage/v/Brown-Sugar-Milk-Tea-With-Coffe-Jelly---Large-0-7765f7182dfdcb2e.jpg",
  "Brown Sugar Earl Grey Milk Tea": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/3cb307fa-2561-4992-9b63-280bf5f8f006_9e24741d-04c8-4985-8840-c744aa57d906_master-menu-item-image_1587575555640.jpg",
  "1 Liter Hitam Manis": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/86372de9-3455-4708-8b1d-d406f78389f9_image.jpg?auto=format",
  "1 Liter Hazelnut Latte": "https://www.jagel.id/api/listimage/v/Hazelnut-Latte---1-Liter-0-7195f665a6caca10.jpg",
  "1 Liter Kurma Tea Latte": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/69f9dd52-daba-4b27-86b8-eb10f4f5f8c0_master-menu-item-image_1590926877468.jpg",
  "Egg Curry Mayo Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/1dd40f46-af69-4941-9a96-d572b2e09644_master-menu-item-image_1607329150051.jpg?resize=728%2C500",
  "Curry Tuna Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/17ecd1f5-c6fa-47bc-9c77-3011e3ab1a1a_menu-item-image_1656990011687.jpg",
  "Tuna Mayo Toast": "https://img-mdpr.freetls.fastly.net/article/D5jf/nm/D5jfSwKmL9JmZ0ZFmSJg83owuQLfU0haYtjWru_KWpw.jpg?width=1400&disable=upscale&auto=webp",
  "Crispy Chicken Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/663597bd-d449-43b5-929d-3fe1325bffe0_84c91315-8cfd-44bb-a425-a9af42c507d6_master-menu-item-image_1585196383073.jpg",
  "Chicken Katsu Curry Mayo Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/82fb7f45-2e45-4eaf-8b99-bcf92945dbf4_master-menu-item-image_1605842119669.jpg?resize=728%2C500",
  "Hamburg Curry Mayo Toast": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/9c026515-39cb-488c-abe2-d637c74a514d_master-menu-item-image_1605842099596.jpg",
  "Crunchy Choco Cheese Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/adadcdcc-9714-4ec3-9737-92f8bc45854e_menu-item-image_1691943057939.jpg",
  "Double Cheese Hamburg Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/8df92e8b-4cdd-4aac-934e-5cd71f5baf56_menu-item-image_1618994617797.jpg",
  "Shrimp Tartar Mayo Toast": "https://static5.orstatic.com/userphoto2/photo/1B/11RW/07GMHK62159A5155E491DBpx.jpg",
  "ChitaToast Truffle Chicken": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/e7a653f4-421c-48b1-9baa-65f9178b569b_menu-item-image_1759734581980.jpg?auto=format",
  "ChitaToast Beef Bulgogi": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/139855b5-ef00-4139-8eec-8e6a14b244b0_menu-item-image_1759734482996.jpg?auto=format",
  "Shrimp Truffle Aioli Toast": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/a4b31ff8-db0c-4abc-bf0c-d54b11fb7ce1_menu-item-image_1629362284138.jpg",
  "Tuna Lado Mudo Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/a1d80306-2feb-4e40-99af-870dd31da6e3_63ea8deb-25b9-41a2-9dde-4cc1eb65f507_master-menu-item-image_1580873752172.jpg",
  "Beef Rendang Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/9aea1e69-1178-43f6-93e2-58c495bafd8e_menu-item-image_1691942888063.jpg",
  "Keripik Oebi Pedas": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/c8813a29-0418-4ecd-b7e3-0a5002a39596_menu-item-image_1630463096331.jpg"
};

// src/actions.ts
async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function hashPassword(password) {
  const salt = crypto.randomUUID();
  return `${salt}:${await sha256Hex(`${salt}:${password}`)}`;
}
async function verifyPassword(password, stored) {
  const [salt, expected] = stored.split(":");
  if (!salt || !expected)
    return false;
  return await sha256Hex(`${salt}:${password}`) === expected;
}
function newToken() {
  return `${crypto.randomUUID()}${crypto.randomUUID()}`.replaceAll("-", "");
}
function newOrderCode() {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `KO-${rand}`;
}
function getDb(ctx) {
  return ctx.db();
}
async function requireAdmin(ctx, token) {
  const db = getDb(ctx);
  const rows = await db.select().from(sessions).where(eq(sessions.token, token)).limit(1);
  const session = rows[0];
  if (!session || session.role !== "admin") {
    throw new Error("Sesi admin tidak valid. Silakan masuk lagi.");
  }
  return db;
}
async function optionalCustomer(ctx, token) {
  if (!token)
    return null;
  const db = ctx.db();
  const rows = await db.select({
    session: sessions,
    customer: customers
  }).from(sessions).innerJoin(customers, eq(sessions.customerId, customers.id)).where(eq(sessions.token, token)).limit(1);
  const row = rows[0];
  if (!row || row.session.role !== "customer")
    return null;
  return row.customer;
}
async function getSetting(db, key) {
  const rows = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return rows[0]?.value ?? "";
}
async function setSetting(db, key, value) {
  await db.insert(settings).values({ key, value }).onConflictDoUpdate({
    target: settings.key,
    set: { value }
  });
}
function minutesOfDay(hhmm) {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}
function jakartaMinutesNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(new Date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return (Number.isFinite(hour) ? hour % 24 : 0) * 60 + (Number.isFinite(minute) ? minute : 0);
}
function isOutletOpenNow(outlet) {
  if (!outlet.isOpen)
    return false;
  const now = jakartaMinutesNow();
  const open = minutesOfDay(outlet.openTime);
  const close = minutesOfDay(outlet.closeTime);
  if (close > open)
    return now >= open && now < close;
  return now >= open || now < close;
}
function adjustedPrice(base, percent) {
  if (percent === 0)
    return base;
  return Math.max(0, Math.round(base * (100 + percent) / 100 / 500) * 500);
}
function normalizePhone(raw) {
  const digits = raw.replace(/[^0-9]/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}
function newRecoveryCode() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const raw = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}
var SEED_BRANDS = [
  {
    slug: "kopi-kenangan",
    name: "Kopi Kenangan",
    tagline: "Kopi susu gula aren yang selalu dirindukan",
    accentColor: "#7A1E2B",
    items: [
      { name: "Kopi Kenangan Mantan", category: "Kopi", description: "Kopi susu dengan gula aren asli Indonesia", price: 18000 },
      { name: "Light Kopi Kenangan Mantan", category: "Kopi", description: "Susu, gula aren, dan biji arabika low acid dari Bumi Banjarnegara", price: 18000 },
      { name: "Light Americano", category: "Kopi", description: "100% biji arabika low acid single origin Banjarnegara", price: 15000 },
      { name: "Kopi Kelapa", category: "Kopi", description: "Espresso dan air kelapa", price: 19000 },
      { name: "Mocha Latte", category: "Kopi", description: "Perpaduan espresso, susu, dan cokelat asli", price: 28000 },
      { name: "Avocado Coffee", category: "Kopi", description: "Kelembutan alpukat dipadu espresso", price: 24000 },
      { name: "Kopi Susu Black Aren", category: "Kopi", description: "Kopi susu dengan gula aren hitam yang lebih pekat", price: 19500 },
      { name: "Creamy Aren Latte", category: "Kopi", description: "Latte gula aren dengan tekstur ekstra creamy", price: 20500 },
      { name: "Butterscotch Aren Latte", category: "Kopi", description: "Latte gula aren dengan sentuhan butterscotch", price: 18500 },
      { name: "Pistachio Aren Latte", category: "Kopi", description: "Latte gula aren dengan rasa pistachio gurih", price: 18500 },
      { name: "Spanish Latte", category: "Kopi", description: "Latte manis creamy ala Spanyol", price: 18000 },
      { name: "Americano", category: "Kopi", description: "Espresso dan air mineral, bold dan bersih", price: 17000 },
      { name: "Cappuccino", category: "Kopi", description: "Espresso dengan foam susu lembut", price: 20500 },
      { name: "Latte", category: "Kopi", description: "Espresso dan susu segar klasik", price: 20500 },
      { name: "Hazelnut Latte", category: "Kopi", description: "Latte dengan sirup hazelnut gurih", price: 23500 },
      { name: "Vanilla Latte", category: "Kopi", description: "Latte dengan aroma vanilla lembut", price: 23500 },
      { name: "Caramel Latte", category: "Kopi", description: "Latte dengan saus karamel manis", price: 23500 },
      { name: "Caramel Macchiato", category: "Kopi", description: "Latte berlapis karamel dan vanilla", price: 25500 },
      { name: "Matcha Espresso", category: "Kopi", description: "Perpaduan matcha dan double shot espresso", price: 23500 },
      { name: "Dua Shot Iced Shaken", category: "Kopi", description: "Double shot espresso dikocok dengan es", price: 23500 },
      { name: "Dua Shot OG Aren", category: "Kopi", description: "Double shot espresso dengan gula aren original", price: 23500 },
      { name: "OG Aren Speculoos Latte", category: "Kopi", description: "Latte gula aren dengan remah speculoos", price: 20500 },
      { name: "Butterscotch Sea Salt Latte", category: "Kopi", description: "Latte butterscotch dengan krim sea salt gurih", price: 23000 },
      { name: "Cafe Malt Latte", category: "Kopi", description: "Latte dengan rasa malt susu panggang", price: 22000 },
      { name: "Banana Americano", category: "Kopi", description: "Americano dengan sentuhan pisang manis", price: 18500 },
      { name: "Korean Banana Latte", category: "Kopi", description: "Latte susu pisang ala Korea", price: 22000 },
      { name: "Marie Regal Latte", category: "Kopi", description: "Espresso, susu, dan sirup vanilla dengan remah Marie Regal", price: 28000 },
      { name: "Oatside Latte", category: "Kopi", description: "Latte dengan susu oat Oatside", price: 23000 },
      { name: "Oatside Kopi Kenangan Mantan", category: "Kopi", description: "Kopi Kenangan Mantan dengan susu oat Oatside", price: 23000 },
      { name: "Kopi Kenangan Mantan Frappe", category: "Frappe", description: "Kopi Kenangan Mantan diblend creamy ala frappe", price: 26500 },
      { name: "Dutch Choco Kenangan Frappe", category: "Frappe", description: "Frappe cokelat Belanda yang pekat", price: 28000 },
      { name: "Vanilla Kenangan Frappe", category: "Frappe", description: "Frappe vanilla lembut diblend halus", price: 24500 },
      { name: "Butterscotch Kenangan Frappe", category: "Frappe", description: "Frappe butterscotch manis gurih", price: 28000 },
      { name: "Matcha Kenangan Frappe", category: "Frappe", description: "Frappe matcha creamy diblend halus", price: 29500 },
      { name: "Kopi Kenangan Mantan with Sultan Boba", category: "Boba Series", description: "Kopi Kenangan Mantan dengan boba sultan yang kenyal", price: 24000 },
      { name: "Susu Sultan Boba Gula Aren", category: "Boba Series", description: "Susu dan gula aren asli dengan sultan boba", price: 24000 },
      { name: "Kenangan Milk Tea with Sultan Boba", category: "Boba Series", description: "Black tea dan susu segar dengan sultan boba", price: 22000 },
      { name: "Cokelat Salted Caramel with Sultan Boba", category: "Boba Series", description: "Cokelat asli, saus karamel gurih, dan sultan boba", price: 30000 },
      { name: "Mocha Latte with Sultan Boba", category: "Boba Series", description: "Mocha latte dengan sultan boba kenyal", price: 32000 },
      { name: "Taro Milk", category: "Non-Kopi", description: "Susu taro ungu yang creamy", price: 18500 },
      { name: "Taro Cloud Milk Tea", category: "Non-Kopi", description: "Milk tea dengan krim taro macchiato", price: 18500 },
      { name: "Taro Cloud Latte", category: "Non-Kopi", description: "Latte susu dengan krim taro di atasnya", price: 21000 },
      { name: "Taro Cloud Matcha", category: "Non-Kopi", description: "Matcha dengan krim taro macchiato", price: 21000 },
      { name: "100% Cokelat", category: "Non-Kopi", description: "Perpaduan bubuk cokelat asli dengan susu", price: 24000 },
      { name: "Dutch Chocolate", category: "Non-Kopi", description: "Cokelat Belanda klasik dengan susu", price: 22000 },
      { name: "Caramel Dutch Choco", category: "Non-Kopi", description: "Cokelat Belanda dengan saus karamel", price: 26500 },
      { name: "Hazelnut Dutch Choco", category: "Non-Kopi", description: "Cokelat Belanda dengan hazelnut", price: 26500 },
      { name: "Hazelnut Choco Milk Tea", category: "Non-Kopi", description: "Milk tea cokelat hazelnut", price: 19500 },
      { name: "Kenangan Milk Tea", category: "Non-Kopi", description: "Teh susu klasik Kopi Kenangan", price: 18000 },
      { name: "Avocado Caramel", category: "Non-Kopi", description: "Alpukat creamy dengan saus karamel", price: 25500 },
      { name: "Avocado Milk", category: "Non-Kopi", description: "Alpukat diblend dengan susu segar", price: 22000 },
      { name: "Matcha Latte", category: "Non-Kopi", description: "Matcha premium dengan susu segar", price: 23000 },
      { name: "Oatside Matcha Latte", category: "Non-Kopi", description: "Matcha latte dengan susu oat Oatside", price: 23000 },
      { name: "Milo Dinosaurus", category: "Non-Kopi", description: "Es Milo dengan taburan Milo melimpah", price: 19500 },
      { name: "Banana Choco", category: "Non-Kopi", description: "Susu pisang cokelat yang manis creamy", price: 23000 },
      { name: "Oreo Shake", category: "Non-Kopi", description: "Milkshake Oreo diblend creamy", price: 22000 },
      { name: "Milk Oreo Crumble", category: "Non-Kopi", description: "Susu dengan remah Oreo crunchy", price: 24500 },
      { name: "Butterscotch Sea Salt Crumble", category: "Non-Kopi", description: "Susu butterscotch sea salt dengan crumble biskuit", price: 21000 },
      { name: "OG Aren Milky Speculoos", category: "Non-Kopi", description: "Susu gula aren dengan remah speculoos", price: 22000 },
      { name: "Susu Grass Jelly", category: "Non-Kopi", description: "Susu segar dengan cincau hitam", price: 20500 },
      { name: "Lemon Black Tea", category: "Teh & Segar", description: "Teh hitam dengan perasan lemon segar", price: 16000 },
      { name: "Fresh Lemonade", category: "Teh & Segar", description: "Lemonade segar pelepas dahaga", price: 17000 },
      { name: "Raspberry Hibiscus", category: "Teh & Segar", description: "Teh hibiscus dengan raspberry asam segar", price: 18500 },
      { name: "OG Thai Tea", category: "Teh & Segar", description: "Thai tea original creamy", price: 18500 },
      { name: "Thai Tea Loaded", category: "Teh & Segar", description: "Thai tea dengan topping melimpah", price: 25500 },
      { name: "Seliter Kenangan \u2014 Kopi Kenangan Mantan", category: "1 Liter", description: "Kopi susu gula aren kemasan 1 liter", price: 85000 },
      { name: "Seliter Kenangan \u2014 Kopi Susu Black Aren", category: "1 Liter", description: "Kopi susu black aren kemasan 1 liter", price: 89000 },
      { name: "Seliter Kenangan \u2014 Caramel Macchiato", category: "1 Liter", description: "Caramel macchiato kemasan 1 liter", price: 93000 },
      { name: "Seliter Kenangan \u2014 Americano", category: "1 Liter", description: "Americano kemasan 1 liter", price: 68000 },
      { name: "Seliter Kenangan \u2014 Latte", category: "1 Liter", description: "Latte kemasan 1 liter", price: 84500 },
      { name: "Seliter Kenangan \u2014 Thai Tea", category: "1 Liter", description: "Thai tea kemasan 1 liter", price: 76500 },
      { name: "Roti Coklat Klasik", category: "Roti & Kue", description: "Roti cokelat klasik Cerita Roti, selembut awan", price: 1e4 },
      { name: "Roti Srikaya", category: "Roti & Kue", description: "Roti lembut isi selai srikaya", price: 14500 },
      { name: "Roti Keju Manis", category: "Roti & Kue", description: "Roti lembut dengan taburan keju manis", price: 13500 },
      { name: "Butter Croissant", category: "Roti & Kue", description: "Croissant renyah beraroma butter", price: 14500 },
      { name: "Chocolate Croissant", category: "Roti & Kue", description: "Croissant renyah isi cokelat", price: 18000 },
      { name: "Chocolate Donut", category: "Roti & Kue", description: "Donat lembut lapis cokelat", price: 12500 },
      { name: "Sugar Donut", category: "Roti & Kue", description: "Donat lembut tabur gula halus", price: 1e4 },
      { name: "Donut Almond", category: "Roti & Kue", description: "Donat dengan taburan almond panggang", price: 14500 },
      { name: "Salt Bread Original", category: "Roti & Kue", description: "Roti garam gurih renyah di luar, lembut di dalam", price: 12500 },
      { name: "Salt Bread Choco Butter", category: "Roti & Kue", description: "Salt bread dengan cokelat butter", price: 12500 },
      { name: "Vanilla Choux Puff", category: "Roti & Kue", description: "Kue sus isi krim vanilla", price: 13500 },
      { name: "Chocolate Choux Puff", category: "Roti & Kue", description: "Kue sus isi krim cokelat", price: 13500 },
      { name: "Strawberry Choux Puff", category: "Roti & Kue", description: "Kue sus isi krim stroberi", price: 13500 },
      { name: "Sweet Honey Soft Baked Cookie", category: "Roti & Kue", description: "Cookie lembut rasa madu manis", price: 18000 },
      { name: "Bananachoco Soft Baked Cookie", category: "Roti & Kue", description: "Cookie lembut pisang cokelat", price: 18500 },
      { name: "Oatmeal Raisin Soft Baked Cookie", category: "Roti & Kue", description: "Cookie oatmeal dengan kismis", price: 18500 },
      { name: "Choco Chip Cookies", category: "Roti & Kue", description: "Cookie klasik dengan choco chip", price: 13500 },
      { name: "Friend Chip Cookie", category: "Roti & Kue", description: "Cookie choco chip ukuran berbagi", price: 16000 },
      { name: "Adam Ayam Toast", category: "Roti & Kue", description: "Roti panggang isi ayam gurih", price: 21000 },
      { name: "Wahyu Sapi Toast", category: "Roti & Kue", description: "Roti panggang isi daging sapi", price: 21000 },
      { name: "Bambang Choco Cheese Toast", category: "Roti & Kue", description: "Roti panggang cokelat keju", price: 18500 },
      { name: "Sandwich Smoked Beef and Cheese", category: "Roti & Kue", description: "Sandwich daging asap dan keju", price: 21000 },
      { name: "Beef & Cheese Jalape\xF1o Bagel", category: "Roti & Kue", description: "Bagel isi daging sapi, keju, dan jalape\xF1o", price: 20500 },
      { name: "Triple Cheese Bagel", category: "Roti & Kue", description: "Bagel dengan tiga jenis keju", price: 18500 },
      { name: "Double Choco Bagel", category: "Roti & Kue", description: "Bagel cokelat ganda", price: 18500 },
      { name: "Strawberry Peanut Butter Panini", category: "Roti & Kue", description: "Panini selai kacang dan stroberi", price: 19500 },
      { name: "Choco Peanut Butter Panini", category: "Roti & Kue", description: "Panini selai kacang dan cokelat", price: 19500 },
      { name: "Classic Peanut Butter Panini", category: "Roti & Kue", description: "Panini selai kacang klasik", price: 18000 },
      { name: "Thai Chicken Spaghetti", category: "Roti & Kue", description: "Spaghetti ayam bumbu Thai", price: 22000 }
    ]
  },
  {
    slug: "janji-jiwa",
    name: "Janji Jiwa",
    tagline: "Kopi dari hati untuk #TemanSejiwa",
    accentColor: "#0E6B5C",
    items: [
      { name: "Es Kopi Susu", category: "Kopi", description: "Espresso, susu segar, dan gula aren", price: 18000 },
      { name: "Es Kopi Hitam", category: "Kopi", description: "Espresso dan gula, disajikan dingin", price: 15000 },
      { name: "Americano", category: "Kopi", description: "Espresso dan air mineral", price: 15000 },
      { name: "Hazelnut Latte", category: "Kopi", description: "Espresso, susu segar, dan hazelnut", price: 23000 },
      { name: "Vanilla Latte", category: "Kopi", description: "Espresso, susu segar, dan vanilla", price: 23000 },
      { name: "Caramel Macchiato", category: "Kopi", description: "Espresso, susu, dan karamel", price: 23000 },
      { name: "Kopi Milo", category: "Kopi", description: "Espresso, susu segar, dan Milo", price: 22000 },
      { name: "Kopi Pokat", category: "Kopi", description: "Espresso, alpukat, dan es krim cokelat", price: 28000 },
      { name: "Kopi Hitam Manis", category: "Kopi", description: "Espresso dan gula, manis seimbang", price: 15000 },
      { name: "Kopi Dolce", category: "Kopi", description: "Espresso dan susu dolce manis", price: 20000 },
      { name: "Latte", category: "Kopi", description: "Espresso dan susu segar", price: 20000 },
      { name: "Kopi Pandan", category: "Kopi", description: "Espresso, susu segar, dan pandan", price: 22000 },
      { name: "Kopi Soklat", category: "Kopi", description: "Espresso, susu segar, dan cokelat", price: 22000 },
      { name: "Kopi Susu Arome", category: "Kopi", description: "Espresso, susu segar, dan sirup arome", price: 23000 },
      { name: "Caramel Latte", category: "Kopi", description: "Espresso, susu segar, dan karamel", price: 23000 },
      { name: "Caramel Creamy", category: "Kopi", description: "Espresso dengan saus karamel dan susu creamy", price: 23000 },
      { name: "Hazelnut Mocha", category: "Kopi", description: "Espresso, hazelnut, dan Milo", price: 23000 },
      { name: "Coco Creamy Latte", category: "Kopi", description: "Espresso dan susu dengan sirup kelapa", price: 23000 },
      { name: "Java Caramel with OREO", category: "Kopi", description: "Kopi karamel creamy dengan remah Oreo", price: 25000 },
      { name: "Kopi Milo Macchiato", category: "Kopi", description: "Espresso, susu, Milo, dan krim macchiato", price: 25000 },
      { name: "Es Koplo", category: "Kopi", description: "Espresso, soklat, dan teh hijau", price: 25000 },
      { name: "Soy Coffee Latte", category: "Kopi", description: "Espresso dan susu kedelai", price: 28000 },
      { name: "Cold Brew", category: "Cold Brew", description: "100% arabika, diseduh dingin", price: 23000 },
      { name: "Sweetened Cold Brew", category: "Cold Brew", description: "Cold brew arabika dengan gula", price: 23000 },
      { name: "Cold Brew Cr\xE8me Macchiato", category: "Cold Brew", description: "Cold brew dengan vanilla dan krim macchiato", price: 25000 },
      { name: "Salted Caramel Macchiato", category: "Cold Brew", description: "Cold brew karamel dengan krim macchiato", price: 25000 },
      { name: "Soklat", category: "Non-Kopi", description: "Cokelat klasik Janji Jiwa", price: 18000 },
      { name: "Es Susu Matcha", category: "Non-Kopi", description: "Matcha dengan susu segar", price: 25000 },
      { name: "Hazelnut Choco", category: "Non-Kopi", description: "Cokelat dengan hazelnut", price: 20000 },
      { name: "Milo Macchiato", category: "Non-Kopi", description: "Milo dengan krim macchiato", price: 22000 },
      { name: "Susu Arome Regal", category: "Non-Kopi", description: "Susu segar, sirup arome, dan biskuit Regal", price: 22000 },
      { name: "Susu Cincau", category: "Non-Kopi", description: "Susu segar, gula aren, dan cincau", price: 22000 },
      { name: "Susu Kopi Jelly", category: "Non-Kopi", description: "Susu segar, gula aren, dan jeli kopi", price: 22000 },
      { name: "Caramelo", category: "Non-Kopi", description: "Milo dengan karamel", price: 23000 },
      { name: "Cookies n Cream with OREO", category: "Non-Kopi", description: "Cookies and cream klasik dengan Oreo", price: 25000 },
      { name: "Berry Caramel with OREO", category: "Non-Kopi", description: "Karamel creamy, mixed berries, dan remah Oreo", price: 25000 },
      { name: "Dirty Matcha Regal", category: "Non-Kopi", description: "Matcha, susu segar, butterscotch, dan Regal", price: 25000 },
      { name: "Sweet Hazelnut Matcha", category: "Non-Kopi", description: "Matcha, susu segar, hazelnut, dan vanilla", price: 25000 },
      { name: "Sugem", category: "Non-Kopi", description: "Susu, berry, dan karamel", price: 25000 },
      { name: "Soklat Berry", category: "Non-Kopi", description: "Susu segar, cokelat, dan berry", price: 28000 },
      { name: "Soya Pandan", category: "Non-Kopi", description: "Susu kedelai dan pandan", price: 28000 },
      { name: "Soy Matcha Latte", category: "Non-Kopi", description: "Susu kedelai dan matcha", price: 28000 },
      { name: "Earl Grey", category: "Teh", description: "Teh earl grey manis", price: 18000 },
      { name: "Teh Cincau Pandan", category: "Teh", description: "Teh, pandan, dan cincau", price: 20000 },
      { name: "Teh Dolce", category: "Teh", description: "Teh dan susu dolce manis", price: 20000 },
      { name: "Brown Sugar Milk Tea With Cincau", category: "Teh", description: "Milk tea brown sugar dengan cincau", price: 23000 },
      { name: "Brown Sugar Milk Tea With Coffee Jelly", category: "Teh", description: "Milk tea brown sugar dengan jeli kopi", price: 23000 },
      { name: "Brown Sugar Earl Grey Milk Tea", category: "Teh", description: "Brown sugar dan teh susu earl grey", price: 25000 },
      { name: "1 Liter Americano", category: "1 Liter", description: "Americano kemasan 1 liter #SatuJanji", price: 55000 },
      { name: "1 Liter Hitam Manis", category: "1 Liter", description: "Kopi hitam manis kemasan 1 liter #SatuJanji", price: 55000 },
      { name: "1 Liter Latte", category: "1 Liter", description: "Latte kemasan 1 liter #SatuJanji", price: 65000 },
      { name: "1 Liter Soklat", category: "1 Liter", description: "Soklat kemasan 1 liter #SatuJanji", price: 75000 },
      { name: "1 Liter Kopi Susu", category: "1 Liter", description: "Kopi susu kemasan 1 liter #SatuJanji", price: 89000 },
      { name: "1 Liter Kopi Milo", category: "1 Liter", description: "Kopi Milo kemasan 1 liter #SatuJanji", price: 90000 },
      { name: "1 Liter Caramel Latte", category: "1 Liter", description: "Caramel latte kemasan 1 liter #SatuJanji", price: 95000 },
      { name: "1 Liter Vanilla Latte", category: "1 Liter", description: "Vanilla latte kemasan 1 liter #SatuJanji", price: 95000 },
      { name: "1 Liter Hazelnut Latte", category: "1 Liter", description: "Hazelnut latte kemasan 1 liter #SatuJanji", price: 95000 },
      { name: "1 Liter Kurma Tea Latte", category: "1 Liter", description: "Teh susu kurma kemasan 1 liter", price: 99000 },
      { name: "Egg and Cheese Toast", category: "Jiwa Toast", description: "Omelet dan keju dengan saus ala Jiwa Toast", price: 22000 },
      { name: "Egg Curry Mayo Toast", category: "Jiwa Toast", description: "Omelet, coleslaw, dan saus kari mayo Jepang", price: 22000 },
      { name: "Curry Tuna Toast", category: "Jiwa Toast", description: "Tuna, coleslaw, omelet, keju, dan saus kare", price: 28000 },
      { name: "Tuna Mayo Toast", category: "Jiwa Toast", description: "Tuna, coleslaw, omelet, keju, dan saus ala Jiwa Toast", price: 28000 },
      { name: "Crispy Chicken Toast", category: "Jiwa Toast", description: "Ayam crispy, coleslaw, omelet keju, dan saus BBQ", price: 32000 },
      { name: "Crispy Chicken Mentai Toast", category: "Jiwa Toast", description: "Ayam crispy, coleslaw, keju, dan saus mentai", price: 32000 },
      { name: "Chicken Katsu Curry Mayo Toast", category: "Jiwa Toast", description: "Ayam katsu, coleslaw, keju, dan saus kari mayo Jepang", price: 32000 },
      { name: "Spicy Bulgogi Toast", category: "Jiwa Toast", description: "Daging sapi, coleslaw, omelet, keju, dan saus bulgogi", price: 32000 },
      { name: "Smoked Beef and Cheese Toast", category: "Jiwa Toast", description: "Daging asap premium, coleslaw, omelet, dan keju", price: 32000 },
      { name: "Hamburg Curry Mayo Toast", category: "Jiwa Toast", description: "Daging sapi, coleslaw, keju, dan saus kari mayo Jepang", price: 32000 },
      { name: "Crunchy Choco Toast", category: "Jiwa Toast", description: "Roti panggang selai cokelat crunchy dan corn flakes", price: 32000 },
      { name: "Cheezy Crispy Chicken Mentai Toast", category: "Jiwa Toast", description: "Ayam crispy, coleslaw, omelet, saus mentai, dan saus keju", price: 35000 },
      { name: "Beef Truffle Mayo Toast", category: "Jiwa Toast", description: "Daging sapi, omelette, keju, garlic, dan saus truffle mayo", price: 35000 },
      { name: "Crunchy Choco Cheese Toast", category: "Jiwa Toast", description: "Roti panggang selai cokelat crunchy dan keju", price: 35000 },
      { name: "Double Cheese Hamburg Toast", category: "Jiwa Toast", description: "Daging sapi, coleslaw, omelet, keju, dan saus keju spesial", price: 35000 },
      { name: "Shrimp Tartar Mayo Toast", category: "Jiwa Toast", description: "Udang, keju, saus tartar, dan taburan parsley", price: 38000 },
      { name: "ChitaToast Truffle Chicken", category: "Jiwa Toast", description: "Ayam, omelette, keripik Chitato, dan saus truffle mayo", price: 38000 },
      { name: "ChitaToast Beef Bulgogi", category: "Jiwa Toast", description: "Kornet sapi, coleslaw, omelette, keripik Chitato, dan saus bulgogi", price: 38000 },
      { name: "Shrimp Truffle Aioli Toast", category: "Jiwa Toast", description: "Udang, keju, saus truffle bawang putih, dan parsley", price: 42000 },
      { name: "Tuna Lado Mudo Toast", category: "Jiwa Toast", description: "Tuna dengan sambal ijo khas Jiwa Toast", price: 50000 },
      { name: "Beef Rendang Toast", category: "Jiwa Toast", description: "Daging sapi dengan bumbu rendang spesial", price: 50000 },
      { name: "Keripik Oebi Pedas", category: "Camilan", description: "Keripik ubi kayu pedas yang bikin nagih, 100% vegan-friendly", price: 18000 }
    ]
  },
  {
    slug: "fore-coffee",
    name: "Fore Coffee",
    tagline: "Kopi premium dari biji pilihan Indonesia",
    accentColor: "#1E7A46",
    items: [
      { name: "Iced Aren Latte", category: "Fore Signature", description: "Gula aren alami berpadu espresso premium \u2014 menu terlaris Fore", price: 31000 },
      { name: "Iced Butterscotch Sea Salt Latte", category: "Fore Signature", description: "Butterscotch dan house blend dengan topping krim sea salt", price: 35000 },
      { name: "Iced Kopi Dari Tani", category: "Fore Signature", description: "Kopi Indonesia yang kuat dengan gula aren khas Nusantara", price: 27000 },
      { name: "Iced Buttercream Latte", category: "Fore Signature", description: "Buttercream coffee di atas kopi susu karamel", price: 33000 },
      { name: "Iced Pandan Latte", category: "Fore Signature", description: "Latte dengan ekstrak pandan alami", price: 31000 },
      { name: "Pandan Cloud Macchiato", category: "Fore Signature", description: "Kopi susu dengan lapisan krim pandan dan taburan gula aren", price: 33000 },
      { name: "Coconut Crunch Latte", category: "Fore Signature", description: "Kopi susu gula aren dan kelapa dengan topping coconut flakes", price: 33000 },
      { name: "Granola Almondmilk Cocoa", category: "Fore Signature", description: "Cokelat susu almond dengan renyahnya choco granola", price: 36000 },
      { name: "Iced Bumi Latte", category: "Coffee", description: "Saus karamel dan butterscotch dengan kopi autentik Indonesia", price: 27000 },
      { name: "Crunchy Cereal Latte", category: "Coffee", description: "Kopi susu sereal manis gurih dengan taburan cornflakes renyah", price: 31000 },
      { name: "Salted Spanish Latte", category: "Coffee", description: "Kopi susu khas Spanyol, manis lembut dan gurih seimbang", price: 27000 },
      { name: "Malty Latte", category: "Coffee", description: "Latte dengan cita rasa malt susu panggang yang creamy", price: 27000 },
      { name: "Caf\xE9 Latte", category: "Coffee", description: "Paduan seimbang espresso dan susu segar", price: 29000 },
      { name: "Cappuccino", category: "Coffee", description: "Espresso dan susu segar dengan lapisan busa tebal", price: 29000 },
      { name: "Dirty Matchapresso", category: "Coffee", description: "Lapisan matcha pekat bertemu espresso bold", price: 31000 },
      { name: "Double Iced Shaken Latte", category: "Coffee", description: "Dua shot espresso dikocok dingin bersama susu dan krim", price: 33000 },
      { name: "Buttercream Tiramisu Latte", category: "Coffee", description: "Kopi susu praline dengan mahkota buttercream tiramisu", price: 34000 },
      { name: "Caramel Praline Macchiato", category: "Coffee", description: "Latte dengan sirup praline kacang dan saus karamel", price: 34000 },
      { name: "Nutty Oat Latte", category: "Coffee", description: "Espresso dengan susu oat dan sirup hazelnut gurih", price: 39000 },
      { name: "Espresso", category: "Coffee", description: "Sari pati biji kopi arabika murni", price: 21000 },
      { name: "Iced Americano", category: "Americano Series", description: "Satu shot espresso dengan segelas air, seimbang dan bold", price: 23000 },
      { name: "Manuka Americano", category: "Americano Series", description: "Americano dengan madu Manuka, energy booster alami", price: 29000 },
      { name: "Triple Peach Americano", category: "Americano Series", description: "Americano dengan tiga jenis buah persik dan elderflower", price: 29000 },
      { name: "Berry Manuka Americano", category: "Americano Series", description: "Stroberi manis asam, madu Manuka, dan espresso", price: 31000 },
      { name: "Sunrise Mont-Black", category: "Americano Series", description: "Espresso Americano dengan sari jeruk segar dan lapisan krim", price: 29000 },
      { name: "Starrycano", category: "Americano Series", description: "Americano bold dengan sari belimbing dan apel manis", price: 29000 },
      { name: "Aceh Gayo", category: "Coffee of The Day", description: "Single origin Gayo: cokelat hitam, rempah, dan butterscotch", price: 24000 },
      { name: "Toraja Sapan", category: "Coffee of The Day", description: "Single origin Toraja: citrus segar, molases, dan rempah", price: 24000 },
      { name: "Bali Kintamani", category: "Coffee of The Day", description: "Single origin Kintamani dengan keasaman jeruk segar", price: 24000 },
      { name: "Classic Milo", category: "Non-Coffee", description: "Minuman malt cokelat nostalgia yang kental dan creamy", price: 25000 },
      { name: "Dark Chocolate", category: "Non-Coffee", description: "Dibuat dari 100% kakao cokelat hitam murni", price: 34000 },
      { name: "Matcha Green Tea", category: "Non-Coffee", description: "Bubuk teh hijau Jepang pilihan dengan susu segar", price: 34000 },
      { name: "Matcha Butter Salt Cream", category: "Non-Coffee", description: "Matcha dengan krim mentega garam gurih di atasnya", price: 31000 },
      { name: "Almond Choco", category: "Non-Coffee", description: "Kakao premium dengan gurihnya susu almond", price: 39000 },
      { name: "Choco Cookie Shake", category: "Fore Junior", description: "Cokelat manis dengan kocokan susu dan biskuit", price: 29000 },
      { name: "Butterscotch Milk Crumble", category: "Fore Junior", description: "Susu butterscotch bertabur remah biskuit karamel", price: 29000 },
      { name: "Vanilla O' Crumbs", category: "Fore Junior", description: "Susu vanila dan remahan biskuit cokelat hitam", price: 29000 },
      { name: "Choco Caramel Cloud", category: "Fore Junior", description: "Cokelat lembut berselimut krim karamel", price: 29000 },
      { name: "Caramel Praline Coffee Ice Blended", category: "Ice Blended", description: "Blended kopi dingin dengan saus karamel dan praline", price: 34000 },
      { name: "Matcha Ice Blended", category: "Ice Blended", description: "Frappe matcha lembut dengan tekstur es halus", price: 34000 },
      { name: "Strawberry Ice Blended", category: "Ice Blended", description: "Susu dingin dengan sari stroberi manis asam", price: 34000 },
      { name: "Chocolate Ice Blended", category: "Ice Blended", description: "Cokelat pekat diblender lembut bersama susu", price: 37000 },
      { name: "Coco Peach Fusion", category: "Refresher", description: "Peach, leci, jeruk citrus, dan air kelapa segar", price: 29000 },
      { name: "Hibiscus Lychee Peach Yakult", category: "Refresher", description: "Teh hibiscus, peach, dan Yakult menyegarkan", price: 29000 },
      { name: "Sunny Citrus Jasmine", category: "Refresher", description: "Teh melati dengan ekstrak jeruk tropis dan madu Manuka", price: 31000 },
      { name: "Golden Sweet Kurma", category: "Refresher", description: "Jujube (kurma Korea), ubi, dan salted caramel", price: 24000 },
      { name: "English Breakfast", category: "Tea", description: "Teh hitam klasik beraroma pekat dan harum", price: 29000 },
      { name: "Green Tea Jasmine", category: "Tea", description: "Teh hijau sejuk dengan aroma melati", price: 29000 },
      { name: "Pure Chamomile", category: "Tea", description: "Seduhan bunga kamomil bebas kafein dengan sentuhan madu", price: 29000 },
      { name: "Green Tea Mint", category: "Tea", description: "Teh hijau dengan sensasi dingin daun mint", price: 29000 },
      { name: "Aren Latte 1L", category: "FOREveryone 1L", description: "Aren latte kemasan botol 1 liter", price: 90000 },
      { name: "Kopi Dari Tani 1L", category: "FOREveryone 1L", description: "Kopi Dari Tani kemasan botol 1 liter", price: 89000 },
      { name: "Bumi Latte 1L", category: "FOREveryone 1L", description: "Bumi Latte kemasan botol 1 liter", price: 89000 },
      { name: "Coco Peach Fusion 1L", category: "FOREveryone 1L", description: "Coco Peach Fusion kemasan botol 1 liter", price: 89000 },
      { name: "Salted Spanish Latte 1L", category: "FOREveryone 1L", description: "Salted Spanish Latte kemasan botol 1 liter", price: 90000 },
      { name: "Pandan Latte 1L", category: "FOREveryone 1L", description: "Pandan Latte kemasan botol 1 liter", price: 99000 },
      { name: "Caf\xE9 Latte 1L", category: "FOREveryone 1L", description: "Caf\xE9 Latte kemasan botol 1 liter", price: 99000 },
      { name: "Dark Chocolate 1L", category: "FOREveryone 1L", description: "Dark Chocolate kemasan botol 1 liter", price: 109000 },
      { name: "Matcha Green Tea 1L", category: "FOREveryone 1L", description: "Matcha Green Tea kemasan botol 1 liter", price: 109000 },
      { name: "Caramel Praline Macchiato 1L", category: "FOREveryone 1L", description: "Caramel Praline Macchiato kemasan botol 1 liter", price: 109000 },
      { name: "Crunchy Cereal Latte 1L", category: "FOREveryone 1L", description: "Crunchy Cereal Latte kemasan botol 1 liter", price: 109000 },
      { name: "Butterscotch Sea Salt Latte 1L", category: "FOREveryone 1L", description: "Butterscotch Sea Salt Latte kemasan botol 1 liter", price: 129000 },
      { name: "Nutty Oat Latte 1L", category: "FOREveryone 1L", description: "Nutty Oat Latte kemasan botol 1 liter", price: 139000 },
      { name: "Almond Choco 1L", category: "FOREveryone 1L", description: "Almond Choco kemasan botol 1 liter", price: 139000 },
      { name: "Butter Croissant", category: "Fore Deli", description: "Croissant renyah berlapis aroma butter Prancis", price: 24000 },
      { name: "Banana Chocolate Cake", category: "Fore Deli", description: "Bolu lembut pisang dan cokelat", price: 27000 },
      { name: "Cempedak Cake", category: "Fore Deli", description: "Bolu wangi dengan serpihan buah cempedak", price: 27000 },
      { name: "Roll Cake Cheese Pandan", category: "Fore Deli", description: "Bolu gulung pandan dengan krim vanila dan keju", price: 27000 },
      { name: "Roll Cake Peanut Butter & Jam", category: "Fore Deli", description: "Bolu gulung selai kacang dan stroberi", price: 27000 },
      { name: "Roll Cake Mocha", category: "Fore Deli", description: "Bolu gulung moka dengan taburan meses cokelat", price: 27000 },
      { name: "Pain au Chocolat", category: "Fore Deli", description: "Pastry lipat renyah berisi batangan cokelat", price: 29000 },
      { name: "Kouign-Amann", category: "Fore Deli", description: "Pastry bundar berlapis karamel gula dan kayu manis", price: 29000 },
      { name: "Klapertart Croissant", category: "Fore Deli", description: "Croissant dengan isian klapertart kelapa muda", price: 33000 },
      { name: "Pain au Tiramisu", category: "Fore Deli", description: "Pastry isi pasta almond tiramisu dan remah kakao", price: 36000 },
      { name: "Cakalang Quiche", category: "Fore Deli", description: "Pai gurih khas Manado isi cakalang asap, telur, krim, dan keju", price: 36000 },
      { name: "Beef & Omelette Toast", category: "Fore Deli", description: "English muffin dengan daging asap, telur dadar, dan keju leleh", price: 36000 },
      { name: "Blueberry Cheese Muffin", category: "Fore Deli", description: "Muffin vanila berisi selai keju blueberry", price: 36000 },
      { name: "Choco Melt Muffin", category: "Fore Deli", description: "Muffin cokelat berisi lelehan cokelat dan choco chips", price: 36000 },
      { name: "Triple Cheese Danish", category: "Fore Deli", description: "Danish renyah dengan krim keju tiga rasa", price: 36000 },
      { name: "Almond Croissant", category: "Fore Deli", description: "Croissant dengan irisan almond panggang dan gula halus", price: 36000 },
      { name: "Beef Mentai Sandwich", category: "Fore Deli", description: "Sandwich daging sapi dengan saus mentai dan cheddar merah", price: 39000 },
      { name: "Cheesy Tuna Sandwich", category: "Fore Deli", description: "Roti wijen hitam isi tuna mayo, mozzarella, dan sayuran", price: 39000 },
      { name: "Chicken Teriyaki Sandwich", category: "Fore Deli", description: "Sandwich ayam teriyaki manis gurih dan mayones", price: 39000 },
      { name: "Smoked Beef & Cheese Sandwich", category: "Fore Deli", description: "Focaccia herba isi daging asap, mozzarella, dan mayones", price: 39000 },
      { name: "Mushroom Truffle Sandwich", category: "Fore Deli", description: "Tumisan jamur dengan saus minyak truffle aromatik", price: 42000 }
    ]
  }
];
function mallOutlet(name, city, pct) {
  return { name, city, openTime: "10:00", closeTime: "22:00", priceAdjustPercent: pct };
}
function standaloneOutlet(name, city, pct = 0, closeTime = "22:00") {
  return { name, city, openTime: "07:00", closeTime, priceAdjustPercent: pct };
}
function stationOutlet(name, city, pct) {
  return { name, city, openTime: "06:00", closeTime: "23:00", priceAdjustPercent: pct };
}
var SURABAYA_OUTLETS = [
  { name: "Ruko Ambengan", city: "Surabaya", openTime: "07:00", closeTime: "22:00", priceAdjustPercent: 0 },
  { name: "Stasiun Gubeng", city: "Surabaya", openTime: "06:00", closeTime: "23:00", priceAdjustPercent: 0 },
  { name: "Tunjungan Plaza 1", city: "Surabaya", openTime: "10:00", closeTime: "22:00", priceAdjustPercent: 0 },
  { name: "Royal Plaza", city: "Surabaya", openTime: "10:00", closeTime: "22:00", priceAdjustPercent: 0 },
  { name: "Pakuwon City Mall", city: "Surabaya", openTime: "10:00", closeTime: "22:00", priceAdjustPercent: 0 },
  { name: "Siwalankerto", city: "Surabaya", openTime: "07:00", closeTime: "21:00", priceAdjustPercent: 0 }
];
var NATIONAL_OUTLETS = [
  mallOutlet("Grand Indonesia", "Jakarta", 10),
  mallOutlet("Kota Kasablanka", "Jakarta", 10),
  mallOutlet("Gandaria City", "Jakarta", 10),
  mallOutlet("Pondok Indah Mall", "Jakarta", 10),
  stationOutlet("Stasiun Gambir", "Jakarta", 15),
  mallOutlet("Mall Artha Gading", "Jakarta", 5),
  mallOutlet("Central Park", "Jakarta", 10),
  mallOutlet("Summarecon Mall Serpong", "Tangerang", 10),
  mallOutlet("AEON Mall BSD City", "Tangerang", 10),
  mallOutlet("Summarecon Mall Bekasi", "Bekasi", 5),
  mallOutlet("Botani Square", "Bogor", 5),
  mallOutlet("Margo City", "Depok", 5),
  mallOutlet("Paris Van Java", "Bandung", 10),
  mallOutlet("Trans Studio Mall Bandung", "Bandung", 5),
  mallOutlet("Cihampelas Walk", "Bandung", 5),
  mallOutlet("Cirebon Super Block", "Cirebon", 0),
  mallOutlet("Paragon City Mall", "Semarang", 5),
  mallOutlet("DP Mall", "Semarang", 5),
  mallOutlet("Ambarrukmo Plaza", "Yogyakarta", 5),
  standaloneOutlet("Jalan Malioboro", "Yogyakarta"),
  mallOutlet("Solo Paragon Mall", "Surakarta", 5),
  mallOutlet("Rita Supermall", "Purwokerto", 0),
  mallOutlet("Rita Supermall Tegal", "Tegal", 0),
  mallOutlet("Grand City", "Surabaya", 5),
  mallOutlet("Ciputra World", "Surabaya", 10),
  mallOutlet("Mal Olympic Garden", "Malang", 5),
  mallOutlet("Kediri Town Square", "Kediri", 0),
  mallOutlet("Sun City Mall", "Madiun", 0),
  mallOutlet("Lippo Plaza Jember", "Jember", 0),
  standaloneOutlet("Banyuwangi Kota", "Banyuwangi", 0, "21:00"),
  mallOutlet("Sun Plaza", "Medan", 10),
  mallOutlet("DeliPark", "Medan", 10),
  mallOutlet("Palembang Square", "Palembang", 5),
  mallOutlet("Palembang Icon", "Palembang", 5),
  mallOutlet("Mall SKA", "Pekanbaru", 5),
  mallOutlet("Grand Batam Mall", "Batam", 5),
  mallOutlet("Transmart Padang", "Padang", 0),
  mallOutlet("Mall Boemi Kedaton", "Bandar Lampung", 5),
  mallOutlet("Jambi Town Square", "Jambi", 0),
  mallOutlet("Bencoolen Mall", "Bengkulu", 0),
  standaloneOutlet("Kota Banda Aceh", "Banda Aceh"),
  mallOutlet("Transmart Pangkal Pinang", "Pangkal Pinang", 0),
  mallOutlet("Tanjung Pinang City Center", "Tanjung Pinang", 0),
  mallOutlet("Duta Mall", "Banjarmasin", 5),
  mallOutlet("Ayani Megamall", "Pontianak", 5),
  mallOutlet("eWalk Balikpapan Superblock", "Balikpapan", 5),
  mallOutlet("Big Mall", "Samarinda", 5),
  mallOutlet("Palma", "Palangkaraya", 0),
  mallOutlet("Trans Studio Mall Makassar", "Makassar", 10),
  mallOutlet("Nipah Park", "Makassar", 5),
  mallOutlet("Manado Town Square", "Manado", 5),
  mallOutlet("Lippo Plaza Kendari", "Kendari", 0),
  mallOutlet("Palu Grand Mall", "Palu", 0),
  standaloneOutlet("Kota Gorontalo", "Gorontalo"),
  mallOutlet("Level 21 Mall", "Denpasar", 5),
  mallOutlet("Beachwalk", "Badung", 10),
  mallOutlet("Lombok Epicentrum Mall", "Mataram", 0),
  mallOutlet("Lippo Plaza Kupang", "Kupang", 0),
  mallOutlet("Maluku City Mall", "Ambon", 0),
  mallOutlet("Mal Jayapura", "Jayapura", 0),
  standaloneOutlet("Kota Sorong", "Sorong")
];
var KK_EXTRA_CITIES = [
  "Cimahi",
  "Tasikmalaya",
  "Garut",
  "Sukabumi",
  "Cianjur",
  "Karawang",
  "Purwakarta",
  "Subang",
  "Indramayu",
  "Majalengka",
  "Kuningan",
  "Sumedang",
  "Banjar",
  "Serang",
  "Cilegon",
  "Tangerang Selatan",
  "Cikarang",
  "Salatiga",
  "Magelang",
  "Pekalongan",
  "Cilacap",
  "Kebumen",
  "Kudus",
  "Jepara",
  "Pati",
  "Demak",
  "Kendal",
  "Klaten",
  "Wonosobo",
  "Temanggung",
  "Sragen",
  "Boyolali",
  "Sukoharjo",
  "Karanganyar",
  "Blora",
  "Brebes",
  "Pemalang",
  "Batang",
  "Bantul",
  "Sleman",
  "Mojokerto",
  "Pasuruan",
  "Probolinggo",
  "Sidoarjo",
  "Gresik",
  "Lamongan",
  "Tuban",
  "Bojonegoro",
  "Nganjuk",
  "Tulungagung",
  "Blitar",
  "Jombang",
  "Situbondo",
  "Lumajang",
  "Bondowoso",
  "Bangkalan",
  "Pamekasan",
  "Sumenep",
  "Batu",
  "Ngawi",
  "Magetan",
  "Ponorogo",
  "Lhokseumawe",
  "Langsa",
  "Binjai",
  "Pematangsiantar",
  "Tebing Tinggi",
  "Tanjungbalai",
  "Sibolga",
  "Padangsidimpuan",
  "Bukittinggi",
  "Payakumbuh",
  "Solok",
  "Pariaman",
  "Dumai",
  "Lubuklinggau",
  "Prabumulih",
  "Pagar Alam",
  "Metro",
  "Baturaja",
  "Singkawang",
  "Banjarbaru",
  "Bontang",
  "Tarakan",
  "Sampit",
  "Pangkalan Bun",
  "Ketapang",
  "Parepare",
  "Palopo",
  "Bitung",
  "Tomohon",
  "Kotamobagu",
  "Baubau",
  "Mamuju",
  "Gianyar",
  "Tabanan",
  "Buleleng",
  "Bima",
  "Ternate",
  "Manokwari",
  "Merauke",
  "Timika"
];
var JJ_EXTRA_CITIES = [
  "Cimahi",
  "Tasikmalaya",
  "Garut",
  "Sukabumi",
  "Cianjur",
  "Karawang",
  "Purwakarta",
  "Subang",
  "Indramayu",
  "Serang",
  "Cilegon",
  "Tangerang Selatan",
  "Cikarang",
  "Salatiga",
  "Magelang",
  "Pekalongan",
  "Cilacap",
  "Kebumen",
  "Kudus",
  "Jepara",
  "Pati",
  "Kendal",
  "Klaten",
  "Sleman",
  "Bantul",
  "Mojokerto",
  "Pasuruan",
  "Probolinggo",
  "Sidoarjo",
  "Gresik",
  "Lamongan",
  "Tuban",
  "Bojonegoro",
  "Tulungagung",
  "Blitar",
  "Jombang",
  "Batu",
  "Ngawi",
  "Binjai",
  "Pematangsiantar",
  "Tebing Tinggi",
  "Bukittinggi",
  "Payakumbuh",
  "Dumai",
  "Lubuklinggau",
  "Prabumulih",
  "Metro",
  "Baturaja",
  "Singkawang",
  "Banjarbaru",
  "Bontang",
  "Tarakan",
  "Sampit",
  "Parepare",
  "Palopo",
  "Bitung",
  "Tomohon",
  "Baubau",
  "Gianyar",
  "Tabanan",
  "Buleleng",
  "Bima",
  "Ternate"
];
var FORE_EXTRA_CITIES = [
  "Tangerang Selatan",
  "Cimahi",
  "Serang",
  "Karawang",
  "Tasikmalaya",
  "Sukabumi",
  "Sidoarjo",
  "Gresik",
  "Magelang",
  "Kudus",
  "Binjai",
  "Bontang",
  "Parepare",
  "Gianyar",
  "Buleleng",
  "Banjarbaru",
  "Singkawang",
  "Sleman",
  "Mojokerto",
  "Pasuruan",
  "Ternate"
];
var KK_OFFICIAL_OUTLETS = KK_OFFICIAL_OUTLET_ROWS.map(([name, city, openTime, closeTime]) => ({
  name,
  city,
  openTime,
  closeTime,
  priceAdjustPercent: 0
}));
function cityOutlets(cities) {
  return cities.map((city, i) => standaloneOutlet(`Kota ${city}`, city, 0, i % 3 === 2 ? "21:00" : "22:00"));
}
var FORE_OFFICIAL_OUTLETS = FORE_OFFICIAL_OUTLET_ROWS.map(([name, city, openTime, closeTime]) => ({
  name,
  city,
  openTime,
  closeTime,
  priceAdjustPercent: 0
}));
var JJ_OFFICIAL_OUTLETS = JJ_OUTLET_ROWS.map(([name, city]) => ({
  name,
  city,
  openTime: "07:00",
  closeTime: "22:00",
  priceAdjustPercent: 0
}));
var SEED_OUTLETS_BY_BRAND = {
  "kopi-kenangan": [...KK_OFFICIAL_OUTLETS],
  "janji-jiwa": [...JJ_OFFICIAL_OUTLETS],
  "fore-coffee": [...FORE_OFFICIAL_OUTLETS]
};
var KK_PARAPHRASE_LEGACY_NAMES = [
  "BP Meruya (Container)",
  "Citraland Mall",
  "Lippo Mall Puri @ The St. Moritz",
  "Mall Taman Anggrek",
  "NEO SOHO",
  "Pancoran China Town Poin",
  "SPBU 34-11609 Joglo (Container)",
  "SPBU 34-11708 Duri Kosambi",
  "SPBU 34.11711 Cendrawasih Cengkareng (Container)",
  "SPBU Jalan Panjang",
  "SPBU Pertamina 34.114.05 Palmerah Utara (Container)",
  "SPBU Pertamina 34.115.08 Panjang Kelapa Dua (Container)",
  "SPBU Pertamina 34.118.06 Satu Maret Taman Surya (Container)",
  "SPBU Pertamina COCO S Parman",
  "SPBU Pertamina Meruya Utara 34.116.12"
];
var LEGACY_OUTLET_NAMES_BY_BRAND = {
  "kopi-kenangan": [
    ...SURABAYA_OUTLETS.map((o) => o.name),
    ...NATIONAL_OUTLETS.map((o) => o.name),
    ...cityOutlets(KK_EXTRA_CITIES).map((o) => o.name),
    ...KK_PARAPHRASE_LEGACY_NAMES
  ],
  "janji-jiwa": [
    ...SURABAYA_OUTLETS.map((o) => o.name),
    ...NATIONAL_OUTLETS.map((o) => o.name),
    ...cityOutlets(JJ_EXTRA_CITIES).map((o) => o.name)
  ],
  "fore-coffee": [
    ...SURABAYA_OUTLETS.map((o) => o.name),
    ...NATIONAL_OUTLETS.map((o) => o.name),
    ...cityOutlets(FORE_EXTRA_CITIES).map((o) => o.name)
  ]
};
async function removeLegacySeedOutlets(db) {
  const brandRows = await db.select().from(brands);
  let removed = 0;
  for (const brand of brandRows) {
    const legacy = LEGACY_OUTLET_NAMES_BY_BRAND[brand.slug];
    if (!legacy)
      continue;
    const keep = new Set((SEED_OUTLETS_BY_BRAND[brand.slug] ?? []).map((o) => o.name));
    const removeNames = [...new Set(legacy)].filter((n) => !keep.has(n));
    if (removeNames.length === 0)
      continue;
    const outletRows = await db.select({ id: outlets.id, name: outlets.name }).from(outlets).where(eq(outlets.brandId, brand.id));
    const ids = outletRows.filter((o) => removeNames.includes(o.name)).map((o) => o.id);
    if (ids.length === 0)
      continue;
    await db.update(orders).set({ outletId: null }).where(inArray(orders.outletId, ids));
    await db.delete(itemOutletPrices).where(inArray(itemOutletPrices.outletId, ids));
    await db.delete(outlets).where(inArray(outlets.id, ids));
    removed += ids.length;
  }
  return removed;
}
var OUTLET_CITY_CORRECTIONS = [
  {
    brandSlug: "janji-jiwa",
    outletName: "Kota Kisaran",
    wrongCity: "Palembang",
    correctCity: "Kisaran"
  }
];
async function fixOutletCityMappings(db) {
  let fixed = 0;
  for (const c of OUTLET_CITY_CORRECTIONS) {
    const brandRows = await db.select({ id: brands.id }).from(brands).where(eq(brands.slug, c.brandSlug));
    const brand = brandRows[0];
    if (!brand)
      continue;
    const updated = await db.update(outlets).set({ city: c.correctCity }).where(and(eq(outlets.brandId, brand.id), eq(outlets.name, c.outletName), eq(outlets.city, c.wrongCity))).returning({ id: outlets.id });
    fixed += updated.length;
  }
  return fixed;
}
async function enforceKopiKenanganDirectory(db) {
  if (await getSetting(db, "kk_directory_enforced") === "1")
    return 0;
  const brandRows = await db.select({ id: brands.id }).from(brands).where(eq(brands.slug, "kopi-kenangan"));
  const brand = brandRows[0];
  let removed = 0;
  if (brand) {
    const officialNames = new Set(KK_OFFICIAL_OUTLET_ROWS.map((r) => r[0]));
    const outletRows = await db.select({ id: outlets.id, name: outlets.name }).from(outlets).where(eq(outlets.brandId, brand.id));
    const ids = outletRows.filter((o) => !officialNames.has(o.name)).map((o) => o.id);
    if (ids.length > 0) {
      await db.update(orders).set({ outletId: null }).where(inArray(orders.outletId, ids));
      await db.delete(itemOutletPrices).where(inArray(itemOutletPrices.outletId, ids));
      await db.delete(outlets).where(inArray(outlets.id, ids));
      removed = ids.length;
    }
  }
  await setSetting(db, "kk_directory_enforced", "1");
  return removed;
}
async function seedItemImages(ctx, db) {
  const maps = {
    "kopi-kenangan": KK_ITEM_IMAGE_URLS,
    "fore-coffee": FORE_ITEM_IMAGE_URLS,
    "janji-jiwa": JJ_ITEM_IMAGE_URLS
  };
  const brandRows = await db.select().from(brands);
  let filled = 0;
  for (const brand of brandRows) {
    const map = maps[brand.slug];
    if (!map)
      continue;
    const itemRows = await db.select().from(menuItems).where(eq(menuItems.brandId, brand.id));
    const missing = itemRows.filter((item) => !item.imageBlobKey && map[item.name]);
    for (let start = 0;start < missing.length; start += 8) {
      const chunk = missing.slice(start, start + 8);
      const results = await Promise.all(chunk.map(async (item) => {
        const url = map[item.name];
        if (!url)
          return false;
        try {
          const res = await fetch(url);
          if (!res.ok)
            return false;
          const contentType = res.headers.get("content-type") ?? "";
          if (!contentType.startsWith("image/"))
            return false;
          const bytes = new Uint8Array(await res.arrayBuffer());
          if (bytes.length === 0 || bytes.length > 3000000)
            return false;
          const key = `menu-${brand.slug}-${item.id}`;
          await ctx.blobs.put(key, bytes, { contentType });
          await db.update(menuItems).set({ imageBlobKey: key }).where(eq(menuItems.id, item.id));
          return true;
        } catch {
          return false;
        }
      }));
      filled += results.filter(Boolean).length;
    }
  }
  return filled;
}
function seedOutletOverride(outlet, outletIndex, itemIndex, itemCount, basePrice) {
  const none = {
    originalPrice: null,
    salePrice: null,
    stock: null,
    isAvailable: true
  };
  if (outlet.city === "Surabaya" && SURABAYA_OUTLETS.some((s) => s.name === outlet.name)) {
    switch (outlet.name) {
      case "Stasiun Gubeng":
        return {
          originalPrice: Math.round(basePrice * 1.3 / 500) * 500,
          salePrice: Math.round(basePrice * 1.18 / 500) * 500,
          stock: null,
          isAvailable: true
        };
      case "Tunjungan Plaza 1":
        return {
          originalPrice: Math.round(basePrice * 1.2 / 500) * 500,
          salePrice: Math.round(basePrice * 1.12 / 500) * 500,
          stock: 20 - itemIndex % 9,
          isAvailable: true
        };
      case "Pakuwon City Mall":
        return {
          ...none,
          stock: 15 - itemIndex % 7,
          isAvailable: itemIndex < itemCount - 1
        };
      case "Royal Plaza":
        return { ...none, stock: 12 - itemIndex % 6 };
      case "Siwalankerto":
        return { ...none, isAvailable: itemIndex < itemCount - 2 };
      default:
        return { ...none, stock: 24 - itemIndex % 11 };
    }
  }
  const unavailable = outletIndex % 4 === 3 && (itemIndex + outletIndex) % 11 === 0;
  if (unavailable)
    return { ...none, isAvailable: false };
  if ((itemIndex + outletIndex) % 3 === 0) {
    return {
      ...none,
      stock: 8 + (itemIndex * 7 + outletIndex * 5) % 18
    };
  }
  return none;
}
async function seedOutletsForBrand(db, brandId, brandSlug) {
  const seedOutlets = SEED_OUTLETS_BY_BRAND[brandSlug] ?? SURABAYA_OUTLETS;
  const itemRows = await db.select().from(menuItems).where(eq(menuItems.brandId, brandId)).orderBy(asc(menuItems.sortOrder), asc(menuItems.id));
  const existingOutlets = await db.select().from(outlets).where(eq(outlets.brandId, brandId));
  const existingNames = new Set(existingOutlets.map((o) => o.name));
  let created = 0;
  for (const [oi, o] of seedOutlets.entries()) {
    if (existingNames.has(o.name))
      continue;
    const inserted = await db.insert(outlets).values({
      brandId,
      name: o.name,
      city: o.city,
      openTime: o.openTime,
      closeTime: o.closeTime,
      priceAdjustPercent: o.priceAdjustPercent,
      sortOrder: oi
    }).returning({ id: outlets.id });
    const outlet = inserted[0];
    if (!outlet)
      continue;
    existingNames.add(o.name);
    created += 1;
    const statements = [];
    for (const [ii, item] of itemRows.entries()) {
      const ov = seedOutletOverride(o, oi, ii, itemRows.length, item.originalPrice);
      if (ov.originalPrice === null && ov.salePrice === null && ov.stock === null && ov.isAvailable) {
        continue;
      }
      statements.push(db.insert(itemOutletPrices).values({
        itemId: item.id,
        outletId: outlet.id,
        originalPrice: ov.originalPrice,
        salePrice: ov.salePrice,
        stock: ov.stock,
        isAvailable: ov.isAvailable
      }));
    }
    const [first, ...rest] = statements;
    if (first)
      await db.batch([first, ...rest]);
  }
  return created;
}
async function seedItemsForBrand(db, brand) {
  const seed = SEED_BRANDS.find((b) => b.slug === brand.slug);
  if (!seed)
    return 0;
  const existing = await db.select().from(menuItems).where(eq(menuItems.brandId, brand.id));
  const names = new Set(existing.map((i) => i.name));
  let created = 0;
  for (const [ii, item] of seed.items.entries()) {
    if (names.has(item.name))
      continue;
    await db.insert(menuItems).values({
      brandId: brand.id,
      name: item.name,
      category: item.category,
      description: item.description,
      originalPrice: item.price,
      salePrice: item.price,
      sortOrder: ii
    });
    created += 1;
  }
  return created;
}
var FOOD_CATEGORIES = new Set([
  "Roti & Kue",
  "Jiwa Toast",
  "Food & Bakery",
  "Fore Deli",
  "Camilan"
]);
function seedVariantsForItem(itemName, category) {
  if (/liter/i.test(category) || /liter/i.test(itemName))
    return [];
  if (FOOD_CATEGORIES.has(category))
    return [];
  const largeDelta = /avocado|pokat/i.test(itemName) ? 8000 : 6000;
  return [
    { name: "Regular \xB7 Ice", priceDelta: 0 },
    { name: "Regular \xB7 Hot", priceDelta: 0 },
    { name: "Large \xB7 Ice", priceDelta: largeDelta },
    { name: "Large \xB7 Hot", priceDelta: largeDelta }
  ];
}
async function seedVariantsForBrand(db, brandId) {
  const itemRows = await db.select().from(menuItems).where(eq(menuItems.brandId, brandId));
  const existing = await db.select().from(itemVariants);
  const withVariants = new Set(existing.map((v) => v.itemId));
  let created = 0;
  for (const item of itemRows) {
    if (withVariants.has(item.id))
      continue;
    const variants = seedVariantsForItem(item.name, item.category);
    for (const [vi, v] of variants.entries()) {
      await db.insert(itemVariants).values({
        itemId: item.id,
        name: v.name,
        priceDelta: v.priceDelta,
        sortOrder: vi
      });
      created += 1;
    }
  }
  return created;
}
var SEED_BUNDLES = [
  {
    brandSlug: "kopi-kenangan",
    name: "Paket Berdua Kenangan",
    description: "2 cup Kopi Kenangan Mantan untuk berdua \u2014 lebih hemat dari beli satuan.",
    price: 32000,
    items: [{ itemName: "Kopi Kenangan Mantan", qty: 2 }]
  },
  {
    brandSlug: "janji-jiwa",
    name: "Paket Duo Sejiwa",
    description: "2 Es Kopi Susu Janji Jiwa, pas untuk diminum berdua.",
    price: 32000,
    items: [{ itemName: "Es Kopi Susu", qty: 2 }]
  },
  {
    brandSlug: "fore-coffee",
    name: "Paket Duo Signature Fore",
    description: "Iced Aren Latte + Iced Pandan Latte, dua signature Fore dalam satu paket.",
    price: 55000,
    items: [
      { itemName: "Iced Aren Latte", qty: 1 },
      { itemName: "Iced Pandan Latte", qty: 1 }
    ]
  }
];
async function seedBundles(db) {
  const brandRows = await db.select().from(brands);
  const itemRows = await db.select().from(menuItems);
  const existing = await db.select().from(bundles);
  let created = 0;
  for (const b of SEED_BUNDLES) {
    const brand = brandRows.find((r) => r.slug === b.brandSlug);
    if (!brand)
      continue;
    if (existing.some((x) => x.brandId === brand.id && x.name === b.name)) {
      continue;
    }
    const components = [];
    let originalTotal = 0;
    let complete = true;
    for (const c of b.items) {
      const item = itemRows.find((i) => i.brandId === brand.id && i.name === c.itemName);
      if (!item) {
        complete = false;
        break;
      }
      components.push({ itemId: item.id, qty: c.qty });
      originalTotal += item.originalPrice * c.qty;
    }
    if (!complete || components.length === 0)
      continue;
    const inserted = await db.insert(bundles).values({
      brandId: brand.id,
      name: b.name,
      description: b.description,
      price: b.price,
      originalPrice: originalTotal
    }).returning({ id: bundles.id });
    const bundle = inserted[0];
    if (!bundle)
      continue;
    for (const c of components) {
      await db.insert(bundleItems).values({
        bundleId: bundle.id,
        itemId: c.itemId,
        qty: c.qty
      });
    }
    created += 1;
  }
  return created;
}
var EWALLET_TOPUP_NOTE = "Penting: kalau transfer dari bank ke e-wallet ini, wajib lebihkan Rp1.000 (saldo kepotong otomatis dari DANA). Contoh: total Rp50.000 \u2192 transfer Rp51.000.";
var SEED_PAYMENTS = [
  {
    name: "QRIS",
    type: "qris",
    accountName: "promo byvita, Service",
    accountNumber: "ID1026622986267",
    instructions: "Scan poster QRIS (NMID: ID1026622986267 \xB7 A01) dengan aplikasi pembayaran apa pun, lalu bayar sesuai total pesanan."
  },
  {
    name: "Bank BCA",
    type: "bank",
    accountName: "Adelia Pravitasari",
    accountNumber: "1160890441",
    instructions: ""
  },
  {
    name: "SeaBank",
    type: "bank",
    accountName: "Adelia Pravitasari",
    accountNumber: "901384413184",
    instructions: ""
  },
  {
    name: "DANA",
    type: "ewallet",
    accountName: "Adelia Pravitasari",
    accountNumber: "089510726016",
    instructions: EWALLET_TOPUP_NOTE
  },
  {
    name: "GoPay",
    type: "ewallet",
    accountName: "Adelia Pravitasari",
    accountNumber: "089525798362",
    instructions: EWALLET_TOPUP_NOTE
  }
];
async function removeBrandCompletely(db, slug) {
  const brandRows = await db.select().from(brands).where(eq(brands.slug, slug));
  const brand = brandRows[0];
  if (!brand)
    return false;
  const itemRows = await db.select({ id: menuItems.id }).from(menuItems).where(eq(menuItems.brandId, brand.id));
  const outletRows = await db.select({ id: outlets.id }).from(outlets).where(eq(outlets.brandId, brand.id));
  const bundleRows = await db.select({ id: bundles.id }).from(bundles).where(eq(bundles.brandId, brand.id));
  const itemIds = itemRows.map((r) => r.id);
  const outletIds = outletRows.map((r) => r.id);
  const bundleIds = bundleRows.map((r) => r.id);
  if (itemIds.length > 0) {
    await db.update(orderItems).set({ itemId: null }).where(inArray(orderItems.itemId, itemIds));
    await db.delete(itemVariants).where(inArray(itemVariants.itemId, itemIds));
    await db.delete(itemOutletPrices).where(inArray(itemOutletPrices.itemId, itemIds));
    await db.delete(bundleItems).where(inArray(bundleItems.itemId, itemIds));
  }
  if (bundleIds.length > 0) {
    await db.update(orderItems).set({ bundleId: null }).where(inArray(orderItems.bundleId, bundleIds));
    await db.delete(bundleItems).where(inArray(bundleItems.bundleId, bundleIds));
    await db.delete(bundles).where(inArray(bundles.id, bundleIds));
  }
  if (outletIds.length > 0) {
    await db.update(orders).set({ outletId: null }).where(inArray(orders.outletId, outletIds));
    await db.delete(itemOutletPrices).where(inArray(itemOutletPrices.outletId, outletIds));
    await db.delete(outlets).where(inArray(outlets.id, outletIds));
  }
  await db.delete(menuItems).where(eq(menuItems.brandId, brand.id));
  await db.delete(brands).where(eq(brands.id, brand.id));
  return true;
}
async function backfillPaymentDetails(db) {
  const rows = await db.select().from(paymentMethods);
  let changed = false;
  for (const [i, p] of SEED_PAYMENTS.entries()) {
    const existing = rows.find((r) => r.name === p.name);
    if (!existing) {
      await db.insert(paymentMethods).values({
        name: p.name,
        type: p.type,
        accountName: p.accountName,
        accountNumber: p.accountNumber,
        instructions: p.instructions,
        sortOrder: i
      });
      changed = true;
      continue;
    }
    if (existing.accountNumber === "" && existing.accountName === "" && existing.instructions === "") {
      await db.update(paymentMethods).set({
        type: p.type,
        accountName: p.accountName,
        accountNumber: p.accountNumber,
        instructions: p.instructions,
        isActive: true
      }).where(eq(paymentMethods.id, existing.id));
      changed = true;
    }
  }
  for (const r of rows) {
    if ((r.name === "Bank Jago" || r.name === "Bank BNI" || r.name === "OVO") && r.accountNumber === "" && r.accountName === "" && r.isActive) {
      await db.update(paymentMethods).set({ isActive: false }).where(eq(paymentMethods.id, r.id));
      changed = true;
    }
  }
  return changed;
}
var brandShape = object({
  id: number2(),
  slug: string2(),
  name: string2(),
  tagline: string2(),
  accentColor: string2(),
  logoUrl: string2().nullable(),
  isActive: boolean2(),
  itemCount: number2()
});
var itemShape = object({
  id: number2(),
  brandId: number2(),
  name: string2(),
  category: string2(),
  description: string2(),
  originalPrice: number2(),
  salePrice: number2(),
  isAvailable: boolean2(),
  imageUrl: string2().nullable()
});
var outletShape = object({
  id: number2(),
  brandId: number2(),
  name: string2(),
  city: string2(),
  isActive: boolean2(),
  openTime: string2(),
  closeTime: string2(),
  isOpen: boolean2(),
  priceAdjustPercent: number2(),
  isOpenNow: boolean2()
});
var variantShape = object({
  id: number2(),
  itemId: number2(),
  name: string2(),
  priceDelta: number2()
});
var bundleShape = object({
  id: number2(),
  brandId: number2(),
  name: string2(),
  description: string2(),
  price: number2(),
  originalPrice: number2(),
  isAvailable: boolean2(),
  items: array(object({
    itemId: number2(),
    itemName: string2(),
    qty: number2()
  }))
});
var overrideShape = object({
  itemId: number2(),
  outletId: number2(),
  originalPrice: number2().nullable(),
  salePrice: number2().nullable(),
  stock: number2().nullable(),
  isAvailable: boolean2()
});
var cityPriceShape = object({
  itemId: number2(),
  city: string2(),
  originalPrice: number2().nullable(),
  salePrice: number2().nullable()
});
var paymentShape = object({
  id: number2(),
  name: string2(),
  type: string2(),
  accountName: string2(),
  accountNumber: string2(),
  instructions: string2(),
  isActive: boolean2()
});
var orderShape = object({
  id: number2(),
  code: string2(),
  customerName: string2(),
  customerPhone: string2(),
  outletName: string2(),
  pickupTime: string2(),
  paymentMethodName: string2(),
  paymentProofUrl: string2().nullable(),
  total: number2(),
  status: string2(),
  note: string2(),
  createdAt: string2(),
  items: array(object({
    itemName: string2(),
    brandName: string2(),
    qty: number2(),
    unitPrice: number2(),
    originalPrice: number2(),
    variantName: string2()
  }))
});
var okResponse = object({ ok: literal(true) });
var appearanceShape = object({
  storeName: string2(),
  storeTagline: string2(),
  welcomeTitle: string2(),
  welcomeMessage: string2(),
  welcomeButton: string2(),
  promoText: string2(),
  accentColor: string2(),
  theme: string2(),
  catalogLayout: string2(),
  showOriginalPrice: boolean2()
});
var THEME_IDS = ["navy", "teal", "custom"];
var THEME_ACCENTS = {
  navy: "#1e3a5f",
  teal: "#0b7285"
};
var APPEARANCE_DEFAULTS = {
  storeName: "Jasdor by Vita",
  storeTagline: "Kopi favoritmu dari brand pilihan, harga spesial dari admin",
  welcomeTitle: "Selamat Datang di Jasdor by Vita",
  welcomeMessage: "",
  welcomeButton: "Siap, mulai pesan",
  promoText: "",
  accentColor: "#1e3a5f",
  theme: "navy",
  catalogLayout: "grid"
};
async function getAppearance(db) {
  const d = APPEARANCE_DEFAULTS;
  const layout = await getSetting(db, "catalog_layout");
  const accentColor = await getSetting(db, "accent_color") || d.accentColor;
  const storedTheme = await getSetting(db, "theme");
  const theme = storedTheme === "teal" || storedTheme === "custom" || storedTheme === "navy" ? storedTheme : accentColor.toLowerCase() !== THEME_ACCENTS.navy && accentColor.toLowerCase() !== THEME_ACCENTS.teal ? "custom" : "navy";
  return {
    storeName: await getSetting(db, "store_name") || d.storeName,
    storeTagline: await getSetting(db, "store_tagline") || d.storeTagline,
    welcomeTitle: await getSetting(db, "welcome_title") || d.welcomeTitle,
    welcomeMessage: await getSetting(db, "welcome_message"),
    welcomeButton: await getSetting(db, "welcome_button") || d.welcomeButton,
    promoText: await getSetting(db, "promo_text"),
    accentColor,
    theme,
    catalogLayout: layout === "list" ? "list" : "grid",
    showOriginalPrice: await getSetting(db, "show_original_price") !== "0"
  };
}
var statsShape = object({
  totalRevenue: number2(),
  totalOrders: number2(),
  revenueToday: number2(),
  ordersToday: number2(),
  pendingCount: number2(),
  itemsSold: number2(),
  avgOrderValue: number2(),
  daily: array(object({
    date: string2(),
    label: string2(),
    orders: number2(),
    revenue: number2()
  })),
  byBrand: array(object({
    brandName: string2(),
    orders: number2(),
    qty: number2(),
    revenue: number2()
  })),
  byStatus: array(object({ status: string2(), count: number2() })),
  topItems: array(object({ itemName: string2(), qty: number2(), revenue: number2() }))
});
function jakartaDateKey(d) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(d);
}
var Actions = {
  seedCatalog: defineAction({
    description: "Seeds the three coffee brand catalogs (Kopi Kenangan, Janji Jiwa, Fore) with their complete published menus (with per-brand outlets across all Indonesian cities the brands operate in, per-outlet price adjustments and price/stock variations, per-item size/temperature variants, and hemat bundles), the store's payment methods with their account details, and default settings if the database is still empty. Also backfills any missing seed menu items, outlets, variants, and bundles for brands that already exist (idempotent per name; admin edits are never overwritten), fills in the store's payment account details on still-empty seeded payment rows, and permanently removes the retired Tomoro Coffee brand (with all its menus, outlets, variants, and bundles) from the database \u2014 order history rows keep their text snapshots. It also enforces the official Kopi Kenangan outlet directory exactly once (any Kopi Kenangan outlet whose name is not in the brand's official directory is removed, leaving exactly 1,393 outlets) and corrects known wrong-city outlet mappings in the source data (the Janji Jiwa Kota Kisaran outlet was listed under Palembang; Kisaran is in North Sumatra). Declared as the post-submit action so the durable production database receives the complete menus and the all-city outlet coverage on publish.",
    request: object({}),
    response: object({
      seeded: boolean2(),
      brandCount: number2(),
      itemCount: number2(),
      outletCount: number2(),
      variantCount: number2(),
      bundleCount: number2()
    }),
    async handler(ctx) {
      const db = ctx.db();
      const removedTomoro = await removeBrandCompletely(db, "tomoro-coffee");
      const existing = await db.select().from(brands);
      if (existing.length > 0) {
        let backfilled = false;
        let variantCount = 0;
        if (await removeLegacySeedOutlets(db) > 0)
          backfilled = true;
        if (await enforceKopiKenanganDirectory(db) > 0)
          backfilled = true;
        if (await fixOutletCityMappings(db) > 0)
          backfilled = true;
        for (const b of existing) {
          const addedItems = await seedItemsForBrand(db, b);
          if (addedItems > 0)
            backfilled = true;
          const addedOutlets = await seedOutletsForBrand(db, b.id, b.slug);
          if (addedOutlets > 0)
            backfilled = true;
          const addedVariants = await seedVariantsForBrand(db, b.id);
          if (addedVariants > 0)
            backfilled = true;
          variantCount += addedVariants;
        }
        const bundleCount = await seedBundles(db);
        if (bundleCount > 0)
          backfilled = true;
        if (removedTomoro)
          backfilled = true;
        if (await seedItemImages(ctx, db) > 0)
          backfilled = true;
        if (await backfillPaymentDetails(db))
          backfilled = true;
        if (await getSetting(db, "admin_whatsapp") === "6285159809665") {
          await setSetting(db, "admin_whatsapp", "628974920111");
          backfilled = true;
        }
        if (await getSetting(db, "theme") === "") {
          const storedAccent = (await getSetting(db, "accent_color")).toLowerCase();
          if (storedAccent !== "" && storedAccent !== THEME_ACCENTS.navy && storedAccent !== THEME_ACCENTS.teal) {
            await setSetting(db, "theme", "custom");
          } else {
            await setSetting(db, "theme", APPEARANCE_DEFAULTS.theme);
            if (storedAccent === THEME_ACCENTS.teal) {
              await setSetting(db, "accent_color", APPEARANCE_DEFAULTS.accentColor);
            }
          }
          backfilled = true;
        }
        const appearanceSeed = [
          ["store_name", APPEARANCE_DEFAULTS.storeName],
          ["store_tagline", APPEARANCE_DEFAULTS.storeTagline],
          ["welcome_title", APPEARANCE_DEFAULTS.welcomeTitle],
          ["welcome_button", APPEARANCE_DEFAULTS.welcomeButton],
          ["accent_color", APPEARANCE_DEFAULTS.accentColor],
          ["theme", APPEARANCE_DEFAULTS.theme],
          ["catalog_layout", APPEARANCE_DEFAULTS.catalogLayout],
          ["show_original_price", "1"]
        ];
        for (const [key, value] of appearanceSeed) {
          if (await getSetting(db, key) === "") {
            await setSetting(db, key, value);
            backfilled = true;
          }
        }
        const allItems = await db.select().from(menuItems);
        const allOutlets = await db.select().from(outlets);
        if (backfilled)
          ctx.invalidateQueries();
        return {
          seeded: backfilled,
          brandCount: existing.length,
          itemCount: allItems.length,
          outletCount: allOutlets.length,
          variantCount,
          bundleCount
        };
      }
      let itemCount = 0;
      let outletCount = 0;
      let variantCount = 0;
      for (const [bi, b] of SEED_BRANDS.entries()) {
        const inserted = await db.insert(brands).values({
          slug: b.slug,
          name: b.name,
          tagline: b.tagline,
          accentColor: b.accentColor,
          sortOrder: bi
        }).returning({ id: brands.id });
        const brand = inserted[0];
        if (!brand)
          continue;
        for (const [ii, item] of b.items.entries()) {
          await db.insert(menuItems).values({
            brandId: brand.id,
            name: item.name,
            category: item.category,
            description: item.description,
            originalPrice: item.price,
            salePrice: item.price,
            sortOrder: ii
          });
          itemCount += 1;
        }
        outletCount += await seedOutletsForBrand(db, brand.id, b.slug);
        variantCount += await seedVariantsForBrand(db, brand.id);
      }
      const bundleCount = await seedBundles(db);
      for (const [pi, p] of SEED_PAYMENTS.entries()) {
        await db.insert(paymentMethods).values({
          name: p.name,
          type: p.type,
          accountName: p.accountName,
          accountNumber: p.accountNumber,
          instructions: p.instructions,
          sortOrder: pi
        });
      }
      await setSetting(db, "price_sync_note", "Harga asli mengacu pada daftar menu yang diterbitkan masing-masing brand (dicek Desember 2026) dan dapat berbeda antar gerai. Harga jual adalah harga khusus di katalog ini.");
      await setSetting(db, "admin_whatsapp", "628974920111");
      await setSetting(db, "store_open", "1");
      await setSetting(db, "price_checked_at", "");
      await setSetting(db, "store_name", APPEARANCE_DEFAULTS.storeName);
      await setSetting(db, "store_tagline", APPEARANCE_DEFAULTS.storeTagline);
      await setSetting(db, "welcome_title", APPEARANCE_DEFAULTS.welcomeTitle);
      await setSetting(db, "welcome_message", APPEARANCE_DEFAULTS.welcomeMessage);
      await setSetting(db, "welcome_button", APPEARANCE_DEFAULTS.welcomeButton);
      await setSetting(db, "promo_text", APPEARANCE_DEFAULTS.promoText);
      await setSetting(db, "accent_color", APPEARANCE_DEFAULTS.accentColor);
      await setSetting(db, "theme", APPEARANCE_DEFAULTS.theme);
      await setSetting(db, "catalog_layout", APPEARANCE_DEFAULTS.catalogLayout);
      await setSetting(db, "show_original_price", "1");
      await seedItemImages(ctx, db);
      ctx.invalidateQueries();
      return {
        seeded: true,
        brandCount: SEED_BRANDS.length,
        itemCount,
        outletCount,
        variantCount,
        bundleCount
      };
    }
  }),
  getCatalog: defineAction({
    description: "Returns all active brands with their menu items (dual prices), per-item variants (Regular/Large, Hot/Ice with price deltas), hemat bundles, each brand's outlets with operating hours and live-computed open/closed status, the per-outlet price/stock overrides, the global store open switch, the price-sync note and last live price-check time, and the admin WhatsApp number used at checkout.",
    request: object({}),
    response: object({
      brands: array(brandShape),
      items: array(itemShape),
      variants: array(variantShape),
      bundles: array(bundleShape),
      outlets: array(outletShape),
      overrides: array(overrideShape),
      cityPrices: array(cityPriceShape),
      priceSyncNote: string2(),
      priceCheckedAt: string2(),
      storeOpen: boolean2(),
      adminWhatsapp: string2(),
      appearance: appearanceShape
    }),
    async handler(ctx) {
      const db = ctx.db();
      const brandRows = await db.select().from(brands).orderBy(asc(brands.sortOrder), asc(brands.id));
      const itemRows = await db.select().from(menuItems).orderBy(asc(menuItems.sortOrder), asc(menuItems.id));
      const variantRows = await db.select().from(itemVariants).orderBy(asc(itemVariants.sortOrder), asc(itemVariants.id));
      const bundleRows = await db.select().from(bundles).orderBy(asc(bundles.sortOrder), asc(bundles.id));
      const bundleItemRows = await db.select().from(bundleItems);
      const outletRows = await db.select().from(outlets).orderBy(asc(outlets.sortOrder), asc(outlets.id));
      const overrideRows = await db.select().from(itemOutletPrices);
      const cityPriceRows = await db.select().from(itemCityPrices);
      const itemName = new Map(itemRows.map((i) => [i.id, i.name]));
      const brands2 = await Promise.all(brandRows.filter((b) => b.isActive).map(async (b) => ({
        id: b.id,
        slug: b.slug,
        name: b.name,
        tagline: b.tagline,
        accentColor: b.accentColor,
        logoUrl: b.logoBlobKey ? await ctx.blobs.getUrl(b.logoBlobKey) : null,
        isActive: b.isActive,
        itemCount: itemRows.filter((i) => i.brandId === b.id).length
      })));
      return {
        brands: brands2,
        items: await Promise.all(itemRows.map(async (i) => ({
          id: i.id,
          brandId: i.brandId,
          name: i.name,
          category: i.category,
          description: i.description,
          originalPrice: i.originalPrice,
          salePrice: i.salePrice,
          isAvailable: i.isAvailable,
          imageUrl: i.imageBlobKey ? await ctx.blobs.getUrl(i.imageBlobKey) : null
        }))),
        variants: variantRows.map((v) => ({
          id: v.id,
          itemId: v.itemId,
          name: v.name,
          priceDelta: v.priceDelta
        })),
        bundles: bundleRows.map((b) => ({
          id: b.id,
          brandId: b.brandId,
          name: b.name,
          description: b.description,
          price: b.price,
          originalPrice: b.originalPrice,
          isAvailable: b.isAvailable,
          items: bundleItemRows.filter((bi) => bi.bundleId === b.id).map((bi) => ({
            itemId: bi.itemId,
            itemName: itemName.get(bi.itemId) ?? "",
            qty: bi.qty
          }))
        })),
        outlets: outletRows.filter((o) => o.isActive).map((o) => ({
          id: o.id,
          brandId: o.brandId,
          name: o.name,
          city: o.city,
          isActive: o.isActive,
          openTime: o.openTime,
          closeTime: o.closeTime,
          isOpen: o.isOpen,
          priceAdjustPercent: o.priceAdjustPercent,
          isOpenNow: isOutletOpenNow(o)
        })),
        overrides: overrideRows.map((o) => ({
          itemId: o.itemId,
          outletId: o.outletId,
          originalPrice: o.originalPrice,
          salePrice: o.salePrice,
          stock: o.stock,
          isAvailable: o.isAvailable
        })),
        cityPrices: cityPriceRows.map((c) => ({
          itemId: c.itemId,
          city: c.city,
          originalPrice: c.originalPrice,
          salePrice: c.salePrice
        })),
        priceSyncNote: await getSetting(db, "price_sync_note"),
        priceCheckedAt: await getSetting(db, "price_checked_at"),
        storeOpen: await getSetting(db, "store_open") !== "0",
        adminWhatsapp: await getSetting(db, "admin_whatsapp"),
        appearance: await getAppearance(db)
      };
    }
  }),
  listPaymentMethods: defineAction({
    description: "Lists active payment methods customers can pay with.",
    request: object({}),
    response: object({ methods: array(paymentShape) }),
    async handler(ctx) {
      const db = ctx.db();
      const rows = await db.select().from(paymentMethods).orderBy(asc(paymentMethods.sortOrder), asc(paymentMethods.id));
      return {
        methods: rows.filter((m) => m.isActive).map((m) => ({
          id: m.id,
          name: m.name,
          type: m.type,
          accountName: m.accountName,
          accountNumber: m.accountNumber,
          instructions: m.instructions,
          isActive: m.isActive
        }))
      };
    }
  }),
  registerCustomer: defineAction({
    description: "Registers a customer account and returns a session token.",
    request: object({
      name: string2().trim().min(2).max(80),
      phone: string2().trim().min(9).max(20),
      password: string2().min(6).max(72)
    }),
    response: object({
      token: string2(),
      customer: object({ id: number2(), name: string2(), phone: string2() })
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const existing = await db.select().from(customers).where(eq(customers.phone, args.phone)).limit(1);
      if (existing.length > 0) {
        throw new Error("Nomor WhatsApp ini sudah terdaftar. Silakan masuk.");
      }
      const inserted = await db.insert(customers).values({
        name: args.name,
        phone: args.phone,
        passwordHash: await hashPassword(args.password)
      }).returning({ id: customers.id });
      const customer = inserted[0];
      if (!customer)
        throw new Error("Gagal membuat akun. Coba lagi.");
      const token = newToken();
      await db.insert(sessions).values({
        token,
        role: "customer",
        customerId: customer.id
      });
      ctx.invalidateQueries();
      return {
        token,
        customer: { id: customer.id, name: args.name, phone: args.phone }
      };
    }
  }),
  loginCustomer: defineAction({
    description: "Logs a customer in with phone number and password.",
    request: object({
      phone: string2().trim().min(9).max(20),
      password: string2().min(1).max(72)
    }),
    response: object({
      token: string2(),
      customer: object({ id: number2(), name: string2(), phone: string2() })
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const rows = await db.select().from(customers).where(eq(customers.phone, args.phone)).limit(1);
      const customer = rows[0];
      if (!customer || !await verifyPassword(args.password, customer.passwordHash)) {
        throw new Error("Nomor WhatsApp atau kata sandi salah.");
      }
      const token = newToken();
      await db.insert(sessions).values({
        token,
        role: "customer",
        customerId: customer.id
      });
      return {
        token,
        customer: { id: customer.id, name: customer.name, phone: customer.phone }
      };
    }
  }),
  getSession: defineAction({
    description: "Resolves a stored session token to the logged-in customer or admin flag.",
    request: object({ token: string2().min(1).max(200) }),
    response: object({
      customer: object({ id: number2(), name: string2(), phone: string2() }).nullable(),
      isAdmin: boolean2()
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const rows = await db.select().from(sessions).where(eq(sessions.token, args.token)).limit(1);
      const session = rows[0];
      if (!session)
        return { customer: null, isAdmin: false };
      if (session.role === "admin")
        return { customer: null, isAdmin: true };
      const customer = await optionalCustomer(ctx, args.token);
      return {
        customer: customer ? { id: customer.id, name: customer.name, phone: customer.phone } : null,
        isAdmin: false
      };
    }
  }),
  logout: defineAction({
    description: "Deletes a session token (customer or admin logout).",
    request: object({ token: string2().min(1).max(200) }),
    response: okResponse,
    async handler(ctx, args) {
      const db = ctx.db();
      await db.delete(sessions).where(eq(sessions.token, args.token));
      return { ok: true };
    }
  }),
  createOrder: defineAction({
    description: "Creates an order from the checkout form (customer name, WhatsApp number, chosen payment method, cart lines \u2014 menu items with an optional variant, or hemat bundles \u2014 the selected outlet, and the chosen pickup time). Rejects orders while the store is globally closed or the outlet is outside its operating hours / manually closed. Prices and stock are resolved per outlet server-side (per-outlet overrides win over the item defaults; variant price deltas are added), tracked stock is decremented for plain item lines, and the order is stored immediately so it appears in the admin order list. The response includes the admin WhatsApp number for the send-to-WhatsApp step.",
    request: object({
      token: string2().max(200).optional(),
      customerName: string2().trim().min(2).max(80),
      customerPhone: string2().trim().min(9).max(20),
      paymentMethodId: number2().int().positive(),
      outletId: number2().int().positive().optional(),
      pickupTime: string2().trim().max(60).default(""),
      note: string2().trim().max(300).default(""),
      items: array(object({
        itemId: number2().int().positive().optional(),
        variantId: number2().int().positive().optional(),
        bundleId: number2().int().positive().optional(),
        qty: number2().int().min(1).max(50)
      })).min(1).max(50)
    }),
    response: object({
      code: string2(),
      total: number2(),
      adminWhatsapp: string2()
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const customer = await optionalCustomer(ctx, args.token);
      const methodRows = await db.select().from(paymentMethods).where(eq(paymentMethods.id, args.paymentMethodId)).limit(1);
      const method = methodRows[0];
      if (!method || !method.isActive) {
        throw new Error("Metode pembayaran tidak tersedia. Pilih yang lain.");
      }
      let outlet = null;
      if (args.outletId) {
        const outletRows = await db.select().from(outlets).where(eq(outlets.id, args.outletId)).limit(1);
        outlet = outletRows[0] ?? null;
        if (!outlet || !outlet.isActive) {
          throw new Error("Outlet yang dipilih tidak tersedia. Pilih outlet lain.");
        }
      }
      if (await getSetting(db, "store_open") === "0") {
        throw new Error("Toko sedang tutup dan belum menerima pesanan. Coba lagi nanti ya.");
      }
      if (outlet && !isOutletOpenNow(outlet)) {
        throw new Error(outlet.isOpen ? `Outlet ${outlet.name} sedang tutup (jam operasional ${outlet.openTime}\u2013${outlet.closeTime}). Pilih outlet lain atau coba lagi saat sudah buka.` : `Outlet ${outlet.name} sedang ditutup sementara oleh admin. Pilih outlet lain ya.`);
      }
      const brandRows = await db.select().from(brands);
      const brandName = new Map(brandRows.map((b) => [b.id, b.name]));
      const brandSlug = new Map(brandRows.map((b) => [b.id, b.slug]));
      let total = 0;
      let kenanganQty = 0;
      const lines = [];
      const outletSold = new Map;
      if (outlet) {
        const allOv = await db.select().from(itemOutletPrices).where(eq(itemOutletPrices.outletId, outlet.id));
        for (const ov of allOv)
          outletSold.set(ov.itemId, ov.isAvailable);
      }
      for (const line of args.items) {
        if (line.bundleId) {
          const bundleRows = await db.select().from(bundles).where(eq(bundles.id, line.bundleId)).limit(1);
          const bundle = bundleRows[0];
          if (!bundle || !bundle.isAvailable) {
            throw new Error("Ada paket bundling yang sudah tidak tersedia. Segarkan katalog.");
          }
          if (outlet && outlet.brandId !== bundle.brandId) {
            throw new Error("Keranjang berisi menu dari brand berbeda. Selesaikan pesanan per brand & outlet dulu ya.");
          }
          const compRows = await db.select().from(bundleItems).where(eq(bundleItems.bundleId, bundle.id));
          for (const comp of compRows) {
            const compRowsItem = await db.select().from(menuItems).where(eq(menuItems.id, comp.itemId)).limit(1);
            const compItem = compRowsItem[0];
            if (!compItem || !compItem.isAvailable) {
              throw new Error(`Isi paket "${bundle.name}" ada yang sudah tidak tersedia. Segarkan katalog.`);
            }
            if (outlet && outletSold.get(comp.itemId) === false) {
              throw new Error(`Menu "${compItem.name}" dalam paket "${bundle.name}" tidak dijual di outlet ${outlet.name}.`);
            }
            if (brandSlug.get(compItem.brandId) === "kopi-kenangan") {
              kenanganQty += comp.qty * line.qty;
            }
          }
          total += bundle.price * line.qty;
          lines.push({
            itemId: null,
            bundleId: bundle.id,
            itemName: bundle.name,
            brandName: brandName.get(bundle.brandId) ?? "",
            variantName: "",
            qty: line.qty,
            unitPrice: bundle.price,
            originalPrice: bundle.originalPrice,
            overrideId: null,
            stockAfter: null
          });
          continue;
        }
        if (!line.itemId) {
          throw new Error("Baris pesanan tidak valid. Segarkan katalog.");
        }
        const itemRows = await db.select().from(menuItems).where(eq(menuItems.id, line.itemId)).limit(1);
        const item = itemRows[0];
        if (!item || !item.isAvailable) {
          throw new Error("Ada menu yang sudah tidak tersedia. Segarkan katalog.");
        }
        if (outlet && outlet.brandId !== item.brandId) {
          throw new Error("Keranjang berisi menu dari brand berbeda. Selesaikan pesanan per brand & outlet dulu ya.");
        }
        let variantName = "";
        let variantDelta = 0;
        if (line.variantId) {
          const variantRows = await db.select().from(itemVariants).where(eq(itemVariants.id, line.variantId)).limit(1);
          const variant = variantRows[0];
          if (!variant || variant.itemId !== item.id) {
            throw new Error(`Varian untuk menu "${item.name}" tidak ditemukan. Segarkan katalog.`);
          }
          variantName = variant.name;
          variantDelta = variant.priceDelta;
        }
        let unitPrice = item.salePrice;
        let originalPrice = item.originalPrice;
        let overrideId = null;
        let stockAfter = null;
        let saleOverridden = false;
        let originalOverridden = false;
        if (outlet) {
          const ovRows = await db.select().from(itemOutletPrices).where(and(eq(itemOutletPrices.itemId, item.id), eq(itemOutletPrices.outletId, outlet.id))).limit(1);
          const ov = ovRows[0];
          if (ov) {
            if (!ov.isAvailable) {
              throw new Error(`Menu "${item.name}" tidak dijual di outlet ${outlet.name}.`);
            }
            if (ov.salePrice !== null) {
              unitPrice = ov.salePrice;
              saleOverridden = true;
            }
            if (ov.originalPrice !== null) {
              originalPrice = ov.originalPrice;
              originalOverridden = true;
            }
            if (ov.stock !== null) {
              if (ov.stock < line.qty) {
                throw new Error(`Stok "${item.name}" di outlet ${outlet.name} tinggal ${ov.stock}. Kurangi jumlahnya ya.`);
              }
              overrideId = ov.id;
              stockAfter = ov.stock - line.qty;
            }
          }
        }
        if (outlet && outlet.city && (!saleOverridden || !originalOverridden)) {
          const cpRows = await db.select().from(itemCityPrices).where(and(eq(itemCityPrices.itemId, item.id), eq(itemCityPrices.city, outlet.city))).limit(1);
          const cp = cpRows[0];
          if (cp) {
            if (!saleOverridden && cp.salePrice !== null) {
              unitPrice = cp.salePrice;
              saleOverridden = true;
            }
            if (!originalOverridden && cp.originalPrice !== null) {
              originalPrice = cp.originalPrice;
              originalOverridden = true;
            }
          }
        }
        if (outlet && outlet.priceAdjustPercent !== 0) {
          if (!saleOverridden) {
            unitPrice = adjustedPrice(unitPrice, outlet.priceAdjustPercent);
          }
          if (!originalOverridden) {
            originalPrice = adjustedPrice(originalPrice, outlet.priceAdjustPercent);
          }
        }
        unitPrice += variantDelta;
        originalPrice += variantDelta;
        total += unitPrice * line.qty;
        if (brandSlug.get(item.brandId) === "kopi-kenangan") {
          kenanganQty += line.qty;
        }
        lines.push({
          itemId: item.id,
          bundleId: null,
          itemName: item.name,
          brandName: brandName.get(item.brandId) ?? "",
          variantName,
          qty: line.qty,
          unitPrice,
          originalPrice,
          overrideId,
          stockAfter
        });
      }
      if (kenanganQty === 1) {
        throw new Error("Kopi Kenangan minimal pemesanan 2 cup. Tambah 1 cup Kopi Kenangan lagi ya.");
      }
      const code = newOrderCode();
      const inserted = await db.insert(orders).values({
        code,
        customerId: customer?.id ?? null,
        customerName: args.customerName,
        customerPhone: args.customerPhone,
        outletId: outlet?.id ?? null,
        outletName: outlet ? outlet.name : "",
        pickupTime: args.pickupTime,
        paymentMethodId: method.id,
        paymentMethodName: method.name,
        total,
        note: args.note
      }).returning({ id: orders.id });
      const order = inserted[0];
      if (!order)
        throw new Error("Gagal menyimpan pesanan. Coba lagi.");
      for (const line of lines) {
        await db.insert(orderItems).values({
          orderId: order.id,
          itemId: line.itemId,
          itemName: line.itemName,
          brandName: line.brandName,
          qty: line.qty,
          unitPrice: line.unitPrice,
          originalPrice: line.originalPrice,
          variantName: line.variantName,
          bundleId: line.bundleId
        });
        if (line.overrideId !== null && line.stockAfter !== null) {
          await db.update(itemOutletPrices).set({ stock: line.stockAfter }).where(eq(itemOutletPrices.id, line.overrideId));
        }
      }
      ctx.invalidateQueries();
      return {
        code,
        total,
        adminWhatsapp: await getSetting(db, "admin_whatsapp")
      };
    }
  }),
  uploadPaymentProof: defineAction({
    description: "Uploads a customer's payment proof image for an existing order. Authorized by the order code plus either the customer's session token (own order) or the WhatsApp number used at checkout. The image is stored as an owned blob and linked to the order so the admin sees it in the order list.",
    request: object({
      code: string2().trim().min(4).max(20),
      token: string2().max(200).optional(),
      phone: string2().trim().max(20).optional(),
      dataBase64: string2().min(10).max(8000000),
      mimeType: string2().min(3).max(60)
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = ctx.db();
      if (!args.mimeType.startsWith("image/")) {
        throw new Error("Bukti bayar harus berupa gambar (foto/screenshot).");
      }
      const rows = await db.select().from(orders).where(eq(orders.code, args.code)).limit(1);
      const order = rows[0];
      if (!order)
        throw new Error("Pesanan tidak ditemukan.");
      let authorized = false;
      if (args.token) {
        const customer = await optionalCustomer(ctx, args.token);
        if (customer && order.customerId === customer.id)
          authorized = true;
      }
      if (!authorized && args.phone && normalizePhone(args.phone) === normalizePhone(order.customerPhone)) {
        authorized = true;
      }
      if (!authorized) {
        throw new Error("Tidak bisa mengunggah bukti untuk pesanan ini. Pastikan kode pesanan dan nomor WhatsApp sesuai dengan yang dipakai saat checkout.");
      }
      const bytes = Buffer.from(args.dataBase64, "base64");
      const key = `payment-proof-${order.id}-${Date.now()}`;
      await ctx.blobs.put(key, bytes, { contentType: args.mimeType });
      await db.update(orders).set({ paymentProofBlobKey: key }).where(eq(orders.id, order.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  listMyOrders: defineAction({
    description: "Lists orders belonging to the logged-in customer, newest first.",
    request: object({ token: string2().min(1).max(200) }),
    response: object({ orders: array(orderShape) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const customer = await optionalCustomer(ctx, args.token);
      if (!customer)
        throw new Error("Silakan masuk untuk melihat pesanan.");
      const rows = await db.select().from(orders).where(eq(orders.customerId, customer.id)).orderBy(desc(orders.id)).limit(50);
      const allLines = await db.select().from(orderItems);
      const orders2 = await Promise.all(rows.map(async (o) => ({
        id: o.id,
        code: o.code,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        outletName: o.outletName,
        pickupTime: o.pickupTime,
        paymentMethodName: o.paymentMethodName,
        paymentProofUrl: o.paymentProofBlobKey ? await ctx.blobs.getUrl(o.paymentProofBlobKey) : null,
        total: o.total,
        status: o.status,
        note: o.note,
        createdAt: o.createdAt.toISOString(),
        items: allLines.filter((l) => l.orderId === o.id).map((l) => ({
          itemName: l.itemName,
          brandName: l.brandName,
          qty: l.qty,
          unitPrice: l.unitPrice,
          originalPrice: l.originalPrice,
          variantName: l.variantName
        }))
      })));
      return { orders: orders2 };
    }
  }),
  adminStatus: defineAction({
    description: "Reports whether an admin password has been set up yet, and whether an admin recovery code exists for the forgot-password flow.",
    request: object({}),
    response: object({
      hasAdminPassword: boolean2(),
      hasRecoveryCode: boolean2()
    }),
    async handler(ctx) {
      const db = ctx.db();
      const hash = await getSetting(db, "admin_password_hash");
      const recovery = await getSetting(db, "admin_recovery_hash");
      return {
        hasAdminPassword: hash.length > 0,
        hasRecoveryCode: recovery.length > 0
      };
    }
  }),
  setupAdmin: defineAction({
    description: "Sets the first admin password (only works while none is set) and returns a one-time recovery code the admin must save \u2014 it is the only way back in if the password is forgotten.",
    request: object({ password: string2().min(6).max(72) }),
    response: object({ token: string2(), recoveryCode: string2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const existing = await getSetting(db, "admin_password_hash");
      if (existing) {
        throw new Error("Kata sandi admin sudah dibuat. Silakan masuk.");
      }
      await setSetting(db, "admin_password_hash", await hashPassword(args.password));
      const recoveryCode = newRecoveryCode();
      await setSetting(db, "admin_recovery_hash", await sha256Hex(recoveryCode.replace(/[^A-Z0-9]/gi, "").toUpperCase()));
      const token = newToken();
      await db.insert(sessions).values({ token, role: "admin" });
      ctx.invalidateQueries();
      return { token, recoveryCode };
    }
  }),
  generateAdminRecoveryCode: defineAction({
    description: "Generates a fresh admin recovery code (admin session required). The code is returned once and only its hash is stored; any previous recovery code stops working.",
    request: object({ token: string2().min(1).max(200) }),
    response: object({ recoveryCode: string2() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const recoveryCode = newRecoveryCode();
      await setSetting(db, "admin_recovery_hash", await sha256Hex(recoveryCode.replace(/[^A-Z0-9]/gi, "").toUpperCase()));
      return { recoveryCode };
    }
  }),
  resetAdminPassword: defineAction({
    description: "Resets the admin password using the one-time recovery code shown when the code was created. On success all existing admin sessions are invalidated and a fresh admin session token is returned.",
    request: object({
      recoveryCode: string2().trim().min(8).max(40),
      newPassword: string2().min(6).max(72)
    }),
    response: object({ token: string2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const stored = await getSetting(db, "admin_recovery_hash");
      if (!stored) {
        throw new Error("Kode pemulihan belum dibuat. Masuk dengan kata sandi admin saat ini, lalu buat kode pemulihan di Pengaturan.");
      }
      const given = await sha256Hex(args.recoveryCode.replace(/[^A-Z0-9]/gi, "").toUpperCase());
      if (given !== stored) {
        throw new Error("Kode pemulihan salah. Periksa lagi kode yang kamu simpan.");
      }
      await setSetting(db, "admin_password_hash", await hashPassword(args.newPassword));
      await setSetting(db, "admin_recovery_hash", "");
      await db.delete(sessions).where(eq(sessions.role, "admin"));
      const token = newToken();
      await db.insert(sessions).values({ token, role: "admin" });
      ctx.invalidateQueries();
      return { token };
    }
  }),
  loginAdmin: defineAction({
    description: "Logs the admin in with the admin password.",
    request: object({ password: string2().min(1).max(72) }),
    response: object({ token: string2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const stored = await getSetting(db, "admin_password_hash");
      if (!stored || !await verifyPassword(args.password, stored)) {
        throw new Error("Kata sandi admin salah.");
      }
      const token = newToken();
      await db.insert(sessions).values({ token, role: "admin" });
      return { token };
    }
  }),
  changeAdminPassword: defineAction({
    description: "Changes the admin password (requires a valid admin session).",
    request: object({
      token: string2().min(1).max(200),
      newPassword: string2().min(6).max(72)
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      await setSetting(db, "admin_password_hash", await hashPassword(args.newPassword));
      return { ok: true };
    }
  }),
  adminGetData: defineAction({
    description: "Returns everything the admin panel needs: all brands (including inactive), all items with their variants, all bundles, all outlets (with operating hours and open switches) with per-outlet price/stock overrides, all payment methods, recent orders (with pickup time and payment proof), and settings.",
    request: object({ token: string2().min(1).max(200) }),
    response: object({
      brands: array(brandShape),
      items: array(itemShape),
      variants: array(variantShape),
      bundles: array(bundleShape),
      outlets: array(outletShape),
      overrides: array(overrideShape),
      cityPrices: array(cityPriceShape),
      payments: array(paymentShape),
      orders: array(orderShape),
      adminWhatsapp: string2(),
      priceSyncNote: string2(),
      priceCheckedAt: string2(),
      storeOpen: boolean2(),
      appearance: appearanceShape,
      stats: statsShape
    }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const brandRows = await db.select().from(brands).orderBy(asc(brands.sortOrder), asc(brands.id));
      const itemRows = await db.select().from(menuItems).orderBy(asc(menuItems.sortOrder), asc(menuItems.id));
      const variantRows = await db.select().from(itemVariants).orderBy(asc(itemVariants.sortOrder), asc(itemVariants.id));
      const bundleRows = await db.select().from(bundles).orderBy(asc(bundles.sortOrder), asc(bundles.id));
      const bundleItemRows = await db.select().from(bundleItems);
      const paymentRows = await db.select().from(paymentMethods).orderBy(asc(paymentMethods.sortOrder), asc(paymentMethods.id));
      const outletRows = await db.select().from(outlets).orderBy(asc(outlets.sortOrder), asc(outlets.id));
      const overrideRows = await db.select().from(itemOutletPrices);
      const cityPriceRows = await db.select().from(itemCityPrices);
      const orderRows = await db.select().from(orders).orderBy(desc(orders.id)).limit(100);
      const allOrderRows = await db.select().from(orders);
      const allLines = await db.select().from(orderItems);
      const liveOrders = allOrderRows.filter((o) => o.status !== "cancelled");
      const liveOrderIds = new Set(liveOrders.map((o) => o.id));
      const todayKey = jakartaDateKey(new Date);
      const dailyMap = new Map;
      for (let i = 13;i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000);
        dailyMap.set(jakartaDateKey(d), { orders: 0, revenue: 0 });
      }
      let revenueToday = 0;
      let ordersToday = 0;
      let totalRevenue = 0;
      for (const o of liveOrders) {
        totalRevenue += o.total;
        const key = jakartaDateKey(o.createdAt);
        if (key === todayKey) {
          ordersToday += 1;
          revenueToday += o.total;
        }
        const bucket = dailyMap.get(key);
        if (bucket) {
          bucket.orders += 1;
          bucket.revenue += o.total;
        }
      }
      const daily = [...dailyMap.entries()].map(([date, v]) => {
        const [y = 1970, m = 1, d = 1] = date.split("-").map(Number);
        return {
          date,
          label: new Intl.DateTimeFormat("id-ID", {
            timeZone: "Asia/Jakarta",
            weekday: "short",
            day: "numeric",
            month: "short"
          }).format(new Date(Date.UTC(y, m - 1, d))),
          orders: v.orders,
          revenue: v.revenue
        };
      });
      const brandMap = new Map;
      const itemMap = new Map;
      let itemsSold = 0;
      for (const l of allLines) {
        if (!liveOrderIds.has(l.orderId))
          continue;
        itemsSold += l.qty;
        const bKey = l.brandName || "Lainnya";
        const b = brandMap.get(bKey) ?? {
          orders: new Set,
          qty: 0,
          revenue: 0
        };
        b.orders.add(l.orderId);
        b.qty += l.qty;
        b.revenue += l.qty * l.unitPrice;
        brandMap.set(bKey, b);
        const it = itemMap.get(l.itemName) ?? { qty: 0, revenue: 0 };
        it.qty += l.qty;
        it.revenue += l.qty * l.unitPrice;
        itemMap.set(l.itemName, it);
      }
      const stats = {
        totalRevenue,
        totalOrders: liveOrders.length,
        revenueToday,
        ordersToday,
        pendingCount: allOrderRows.filter((o) => o.status === "pending").length,
        itemsSold,
        avgOrderValue: liveOrders.length > 0 ? Math.round(totalRevenue / liveOrders.length) : 0,
        daily,
        byBrand: [...brandMap.entries()].map(([brandName, v]) => ({
          brandName,
          orders: v.orders.size,
          qty: v.qty,
          revenue: v.revenue
        })).sort((a, b) => b.revenue - a.revenue),
        byStatus: ["pending", "processing", "done", "cancelled"].map((status) => ({
          status,
          count: allOrderRows.filter((o) => o.status === status).length
        })),
        topItems: [...itemMap.entries()].map(([itemName, v]) => ({
          itemName,
          qty: v.qty,
          revenue: v.revenue
        })).sort((a, b) => b.qty - a.qty).slice(0, 8)
      };
      const itemName = new Map(itemRows.map((i) => [i.id, i.name]));
      const brands2 = await Promise.all(brandRows.map(async (b) => ({
        id: b.id,
        slug: b.slug,
        name: b.name,
        tagline: b.tagline,
        accentColor: b.accentColor,
        logoUrl: b.logoBlobKey ? await ctx.blobs.getUrl(b.logoBlobKey) : null,
        isActive: b.isActive,
        itemCount: itemRows.filter((i) => i.brandId === b.id).length
      })));
      const orders2 = await Promise.all(orderRows.map(async (o) => ({
        id: o.id,
        code: o.code,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        outletName: o.outletName,
        pickupTime: o.pickupTime,
        paymentMethodName: o.paymentMethodName,
        paymentProofUrl: o.paymentProofBlobKey ? await ctx.blobs.getUrl(o.paymentProofBlobKey) : null,
        total: o.total,
        status: o.status,
        note: o.note,
        createdAt: o.createdAt.toISOString(),
        items: allLines.filter((l) => l.orderId === o.id).map((l) => ({
          itemName: l.itemName,
          brandName: l.brandName,
          qty: l.qty,
          unitPrice: l.unitPrice,
          originalPrice: l.originalPrice,
          variantName: l.variantName
        }))
      })));
      return {
        brands: brands2,
        items: await Promise.all(itemRows.map(async (i) => ({
          id: i.id,
          brandId: i.brandId,
          name: i.name,
          category: i.category,
          description: i.description,
          originalPrice: i.originalPrice,
          salePrice: i.salePrice,
          isAvailable: i.isAvailable,
          imageUrl: i.imageBlobKey ? await ctx.blobs.getUrl(i.imageBlobKey) : null
        }))),
        variants: variantRows.map((v) => ({
          id: v.id,
          itemId: v.itemId,
          name: v.name,
          priceDelta: v.priceDelta
        })),
        bundles: bundleRows.map((b) => ({
          id: b.id,
          brandId: b.brandId,
          name: b.name,
          description: b.description,
          price: b.price,
          originalPrice: b.originalPrice,
          isAvailable: b.isAvailable,
          items: bundleItemRows.filter((bi) => bi.bundleId === b.id).map((bi) => ({
            itemId: bi.itemId,
            itemName: itemName.get(bi.itemId) ?? "",
            qty: bi.qty
          }))
        })),
        outlets: outletRows.map((o) => ({
          id: o.id,
          brandId: o.brandId,
          name: o.name,
          city: o.city,
          isActive: o.isActive,
          openTime: o.openTime,
          closeTime: o.closeTime,
          isOpen: o.isOpen,
          priceAdjustPercent: o.priceAdjustPercent,
          isOpenNow: isOutletOpenNow(o)
        })),
        overrides: overrideRows.map((o) => ({
          itemId: o.itemId,
          outletId: o.outletId,
          originalPrice: o.originalPrice,
          salePrice: o.salePrice,
          stock: o.stock,
          isAvailable: o.isAvailable
        })),
        cityPrices: cityPriceRows.map((c) => ({
          itemId: c.itemId,
          city: c.city,
          originalPrice: c.originalPrice,
          salePrice: c.salePrice
        })),
        payments: paymentRows.map((m) => ({
          id: m.id,
          name: m.name,
          type: m.type,
          accountName: m.accountName,
          accountNumber: m.accountNumber,
          instructions: m.instructions,
          isActive: m.isActive
        })),
        orders: orders2,
        adminWhatsapp: await getSetting(db, "admin_whatsapp"),
        priceSyncNote: await getSetting(db, "price_sync_note"),
        priceCheckedAt: await getSetting(db, "price_checked_at"),
        storeOpen: await getSetting(db, "store_open") !== "0",
        appearance: await getAppearance(db),
        stats
      };
    }
  }),
  adminAddBrand: defineAction({
    description: "Adds a new brand catalog (admin).",
    request: object({
      token: string2().min(1).max(200),
      name: string2().trim().min(2).max(60),
      tagline: string2().trim().max(120).default(""),
      accentColor: string2().trim().min(4).max(9).default("#2B1A12")
    }),
    response: object({ id: number2() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const slug = args.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `brand-${Date.now()}`;
      const inserted = await db.insert(brands).values({
        slug: `${slug}-${Math.floor(Math.random() * 1e4)}`,
        name: args.name,
        tagline: args.tagline,
        accentColor: args.accentColor,
        sortOrder: 99
      }).returning({ id: brands.id });
      const brand = inserted[0];
      if (!brand)
        throw new Error("Gagal menambah brand.");
      ctx.invalidateQueries();
      return { id: brand.id };
    }
  }),
  adminUpdateBrand: defineAction({
    description: "Edits a brand's name, tagline, accent color, or active flag (admin).",
    request: object({
      token: string2().min(1).max(200),
      brandId: number2().int().positive(),
      name: string2().trim().min(2).max(60).optional(),
      tagline: string2().trim().max(120).optional(),
      accentColor: string2().trim().min(4).max(9).optional(),
      isActive: boolean2().optional()
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const patch = {};
      if (args.name !== undefined)
        patch.name = args.name;
      if (args.tagline !== undefined)
        patch.tagline = args.tagline;
      if (args.accentColor !== undefined)
        patch.accentColor = args.accentColor;
      if (args.isActive !== undefined)
        patch.isActive = args.isActive;
      await db.update(brands).set(patch).where(eq(brands.id, args.brandId));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminSetBrandLogo: defineAction({
    description: "Uploads/replaces a brand logo image (admin). Stored as an owned blob.",
    request: object({
      token: string2().min(1).max(200),
      brandId: number2().int().positive(),
      dataBase64: string2().min(10).max(6000000),
      mimeType: string2().min(3).max(60)
    }),
    response: object({ logoUrl: string2() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      if (!args.mimeType.startsWith("image/")) {
        throw new Error("File logo harus berupa gambar.");
      }
      const bytes = Buffer.from(args.dataBase64, "base64");
      const key = `brand-logo-${args.brandId}-${Date.now()}`;
      await ctx.blobs.put(key, bytes, { contentType: args.mimeType });
      await db.update(brands).set({ logoBlobKey: key }).where(eq(brands.id, args.brandId));
      ctx.invalidateQueries();
      return { logoUrl: await ctx.blobs.getUrl(key) };
    }
  }),
  adminRemoveBrandLogo: defineAction({
    description: "Removes a brand's uploaded logo (admin).",
    request: object({
      token: string2().min(1).max(200),
      brandId: number2().int().positive()
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      await db.update(brands).set({ logoBlobKey: null }).where(eq(brands.id, args.brandId));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminSetItemImage: defineAction({
    description: "Uploads/replaces a menu item's photo (admin). Stored as an owned blob; replaces the seeded official brand photo for that item.",
    request: object({
      token: string2().min(1).max(200),
      itemId: number2().int().positive(),
      dataBase64: string2().min(10).max(6000000),
      mimeType: string2().min(3).max(60)
    }),
    response: object({ imageUrl: string2() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      if (!args.mimeType.startsWith("image/")) {
        throw new Error("File foto harus berupa gambar.");
      }
      const bytes = Buffer.from(args.dataBase64, "base64");
      const key = `menu-photo-${args.itemId}-${Date.now()}`;
      await ctx.blobs.put(key, bytes, { contentType: args.mimeType });
      await db.update(menuItems).set({ imageBlobKey: key }).where(eq(menuItems.id, args.itemId));
      ctx.invalidateQueries();
      return { imageUrl: await ctx.blobs.getUrl(key) };
    }
  }),
  adminRemoveItemImage: defineAction({
    description: "Removes a menu item's photo (admin); the card falls back to the brand artwork.",
    request: object({
      token: string2().min(1).max(200),
      itemId: number2().int().positive()
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      await db.update(menuItems).set({ imageBlobKey: null }).where(eq(menuItems.id, args.itemId));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminSaveItem: defineAction({
    description: "Creates or updates a menu item, including its original (brand) price and the admin selling price (admin).",
    request: object({
      token: string2().min(1).max(200),
      id: number2().int().positive().optional(),
      brandId: number2().int().positive(),
      name: string2().trim().min(2).max(90),
      category: string2().trim().min(1).max(40),
      description: string2().trim().max(200).default(""),
      originalPrice: number2().int().min(0).max(1e7),
      salePrice: number2().int().min(0).max(1e7),
      isAvailable: boolean2().default(true)
    }),
    response: object({ id: number2() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const values = {
        brandId: args.brandId,
        name: args.name,
        category: args.category,
        description: args.description,
        originalPrice: args.originalPrice,
        salePrice: args.salePrice,
        isAvailable: args.isAvailable
      };
      if (args.id) {
        await db.update(menuItems).set(values).where(eq(menuItems.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const inserted = await db.insert(menuItems).values({ ...values, sortOrder: 99 }).returning({ id: menuItems.id });
      const item = inserted[0];
      if (!item)
        throw new Error("Gagal menyimpan menu.");
      ctx.invalidateQueries();
      return { id: item.id };
    }
  }),
  adminDeleteItem: defineAction({
    description: "Deletes a menu item from a brand catalog (admin).",
    request: object({
      token: string2().min(1).max(200),
      itemId: number2().int().positive()
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      await db.delete(itemOutletPrices).where(eq(itemOutletPrices.itemId, args.itemId));
      await db.delete(itemCityPrices).where(eq(itemCityPrices.itemId, args.itemId));
      await db.delete(itemVariants).where(eq(itemVariants.itemId, args.itemId));
      await db.delete(bundleItems).where(eq(bundleItems.itemId, args.itemId));
      await db.delete(menuItems).where(eq(menuItems.id, args.itemId));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminSetItemVariants: defineAction({
    description: "Replaces a menu item's variant list (Regular/Large, Hot/Ice, etc.) with the given names and price deltas (admin). An empty list removes all variants from the item.",
    request: object({
      token: string2().min(1).max(200),
      itemId: number2().int().positive(),
      variants: array(object({
        name: string2().trim().min(1).max(40),
        priceDelta: number2().int().min(-1e5).max(1e6)
      })).max(12)
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const itemRows = await db.select().from(menuItems).where(eq(menuItems.id, args.itemId)).limit(1);
      if (!itemRows[0])
        throw new Error("Menu tidak ditemukan.");
      await db.delete(itemVariants).where(eq(itemVariants.itemId, args.itemId));
      for (const [vi, v] of args.variants.entries()) {
        await db.insert(itemVariants).values({
          itemId: args.itemId,
          name: v.name,
          priceDelta: v.priceDelta,
          sortOrder: vi
        });
      }
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminSaveBundle: defineAction({
    description: "Creates or updates a hemat bundle: name, description, bundle price, struck-through normal total, availability, and its component items with quantities (admin).",
    request: object({
      token: string2().min(1).max(200),
      id: number2().int().positive().optional(),
      brandId: number2().int().positive(),
      name: string2().trim().min(2).max(90),
      description: string2().trim().max(200).default(""),
      price: number2().int().min(0).max(1e7),
      originalPrice: number2().int().min(0).max(1e7),
      isAvailable: boolean2().default(true),
      items: array(object({
        itemId: number2().int().positive(),
        qty: number2().int().min(1).max(20)
      })).min(1).max(20)
    }),
    response: object({ id: number2() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const values = {
        brandId: args.brandId,
        name: args.name,
        description: args.description,
        price: args.price,
        originalPrice: args.originalPrice,
        isAvailable: args.isAvailable
      };
      let bundleId = args.id;
      if (bundleId) {
        await db.update(bundles).set(values).where(eq(bundles.id, bundleId));
      } else {
        const inserted = await db.insert(bundles).values({ ...values, sortOrder: 99 }).returning({ id: bundles.id });
        bundleId = inserted[0]?.id;
        if (!bundleId)
          throw new Error("Gagal menyimpan paket bundling.");
      }
      await db.delete(bundleItems).where(eq(bundleItems.bundleId, bundleId));
      for (const c of args.items) {
        await db.insert(bundleItems).values({
          bundleId,
          itemId: c.itemId,
          qty: c.qty
        });
      }
      ctx.invalidateQueries();
      return { id: bundleId };
    }
  }),
  adminDeleteBundle: defineAction({
    description: "Deletes a hemat bundle and its component list (admin). Past orders keep their bundle name snapshot.",
    request: object({
      token: string2().min(1).max(200),
      bundleId: number2().int().positive()
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      await db.update(orderItems).set({ bundleId: null }).where(eq(orderItems.bundleId, args.bundleId));
      await db.delete(bundleItems).where(eq(bundleItems.bundleId, args.bundleId));
      await db.delete(bundles).where(eq(bundles.id, args.bundleId));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminSaveOutlet: defineAction({
    description: "Creates or updates an outlet for a brand (name, city, active flag, operating hours, the manual open/closed switch, and the outlet-wide price adjustment percent applied to prices not overridden per item) (admin).",
    request: object({
      token: string2().min(1).max(200),
      id: number2().int().positive().optional(),
      brandId: number2().int().positive(),
      name: string2().trim().min(2).max(60),
      city: string2().trim().max(60).default(""),
      isActive: boolean2().default(true),
      openTime: string2().regex(/^\d{2}:\d{2}$/, "Format jam HH:MM").default("07:00"),
      closeTime: string2().regex(/^\d{2}:\d{2}$/, "Format jam HH:MM").default("22:00"),
      isOpen: boolean2().default(true),
      priceAdjustPercent: number2().int().min(-50).max(200).default(0)
    }),
    response: object({ id: number2() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const values = {
        brandId: args.brandId,
        name: args.name,
        city: args.city,
        isActive: args.isActive,
        openTime: args.openTime,
        closeTime: args.closeTime,
        isOpen: args.isOpen,
        priceAdjustPercent: args.priceAdjustPercent
      };
      if (args.id) {
        await db.update(outlets).set(values).where(eq(outlets.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const inserted = await db.insert(outlets).values({ ...values, sortOrder: 99 }).returning({ id: outlets.id });
      const outlet = inserted[0];
      if (!outlet)
        throw new Error("Gagal menyimpan outlet.");
      ctx.invalidateQueries();
      return { id: outlet.id };
    }
  }),
  adminDeleteOutlet: defineAction({
    description: "Deletes an outlet and all of its per-item price/stock overrides (admin).",
    request: object({
      token: string2().min(1).max(200),
      outletId: number2().int().positive()
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      await db.delete(itemOutletPrices).where(eq(itemOutletPrices.outletId, args.outletId));
      await db.delete(outlets).where(eq(outlets.id, args.outletId));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminSetItemOutlet: defineAction({
    description: "Sets (or clears, when all price/stock fields are null and the item stays available) one menu item's per-outlet override: original price, selling price, stock (null = untracked), and whether the item is sold at that outlet (admin).",
    request: object({
      token: string2().min(1).max(200),
      itemId: number2().int().positive(),
      outletId: number2().int().positive(),
      originalPrice: number2().int().min(0).max(1e7).nullable(),
      salePrice: number2().int().min(0).max(1e7).nullable(),
      stock: number2().int().min(0).max(1e5).nullable(),
      isAvailable: boolean2()
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const itemRows = await db.select().from(menuItems).where(eq(menuItems.id, args.itemId)).limit(1);
      const outletRows = await db.select().from(outlets).where(eq(outlets.id, args.outletId)).limit(1);
      const item = itemRows[0];
      const outlet = outletRows[0];
      if (!item || !outlet || outlet.brandId !== item.brandId) {
        throw new Error("Menu atau outlet tidak ditemukan untuk brand ini.");
      }
      const isDefault = args.originalPrice === null && args.salePrice === null && args.stock === null && args.isAvailable;
      if (isDefault) {
        await db.delete(itemOutletPrices).where(and(eq(itemOutletPrices.itemId, args.itemId), eq(itemOutletPrices.outletId, args.outletId)));
      } else {
        await db.insert(itemOutletPrices).values({
          itemId: args.itemId,
          outletId: args.outletId,
          originalPrice: args.originalPrice,
          salePrice: args.salePrice,
          stock: args.stock,
          isAvailable: args.isAvailable
        }).onConflictDoUpdate({
          target: [
            itemOutletPrices.itemId,
            itemOutletPrices.outletId
          ],
          set: {
            originalPrice: args.originalPrice,
            salePrice: args.salePrice,
            stock: args.stock,
            isAvailable: args.isAvailable
          }
        });
      }
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminSetCityPrices: defineAction({
    description: "Saves a batch of per-city price overrides for one brand and one city (admin): each entry sets an item's original and/or selling price for every outlet of that brand in that city; an entry with both prices null clears the item's city override so it falls back to the base catalog price. City prices win over the outlet percent adjustment and base prices, but lose to per-outlet overrides.",
    request: object({
      token: string2().min(1).max(200),
      brandId: number2().int().positive(),
      city: string2().trim().min(1).max(120),
      entries: array(object({
        itemId: number2().int().positive(),
        originalPrice: number2().int().min(0).max(1e7).nullable(),
        salePrice: number2().int().min(0).max(1e7).nullable()
      })).max(400)
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const cityOutlets = await db.select().from(outlets).where(and(eq(outlets.brandId, args.brandId), eq(outlets.city, args.city))).limit(1);
      if (cityOutlets.length === 0) {
        throw new Error(`Brand ini tidak punya outlet di kota "${args.city}".`);
      }
      const brandItems = await db.select().from(menuItems).where(eq(menuItems.brandId, args.brandId));
      const validItemIds = new Set(brandItems.map((i) => i.id));
      for (const entry of args.entries) {
        if (!validItemIds.has(entry.itemId)) {
          throw new Error("Ada menu yang bukan milik brand ini.");
        }
        if (entry.originalPrice === null && entry.salePrice === null) {
          await db.delete(itemCityPrices).where(and(eq(itemCityPrices.itemId, entry.itemId), eq(itemCityPrices.city, args.city)));
        } else {
          await db.insert(itemCityPrices).values({
            itemId: entry.itemId,
            city: args.city,
            originalPrice: entry.originalPrice,
            salePrice: entry.salePrice
          }).onConflictDoUpdate({
            target: [itemCityPrices.itemId, itemCityPrices.city],
            set: {
              originalPrice: entry.originalPrice,
              salePrice: entry.salePrice
            }
          });
        }
      }
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminBulkSetSalePrice: defineAction({
    description: "Bulk selling-price change (admin): sets the selling price of every menu item whose original price equals the given amount \u2014 optionally limited to one brand \u2014 across all cities at once. Updates the items' base selling price plus every per-city and per-outlet price row whose effective original price matches (an explicitly stored original price, or the item's base original price when the row stores none), so the new selling price applies in every city without editing items one by one. Original prices themselves are never changed.",
    request: object({
      token: string2().min(1).max(200),
      brandId: number2().int().positive().nullable().default(null),
      originalPrice: number2().int().min(0).max(1e7),
      newSalePrice: number2().int().min(0).max(1e7)
    }),
    response: object({
      ok: literal(true),
      itemsUpdated: number2(),
      cityRowsUpdated: number2(),
      outletRowsUpdated: number2()
    }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const allItems = await db.select().from(menuItems);
      const inScope = new Map(allItems.filter((i) => args.brandId === null || i.brandId === args.brandId).map((i) => [i.id, i]));
      let itemsUpdated = 0;
      for (const item of inScope.values()) {
        if (item.originalPrice !== args.originalPrice)
          continue;
        if (item.salePrice !== args.newSalePrice) {
          await db.update(menuItems).set({ salePrice: args.newSalePrice }).where(eq(menuItems.id, item.id));
          itemsUpdated += 1;
        }
      }
      const cityRows = await db.select().from(itemCityPrices);
      let cityRowsUpdated = 0;
      for (const row of cityRows) {
        const item = inScope.get(row.itemId);
        if (!item)
          continue;
        const effectiveOriginal = row.originalPrice ?? item.originalPrice;
        if (effectiveOriginal !== args.originalPrice)
          continue;
        if (row.salePrice !== args.newSalePrice) {
          await db.update(itemCityPrices).set({ salePrice: args.newSalePrice }).where(eq(itemCityPrices.id, row.id));
          cityRowsUpdated += 1;
        }
      }
      const outletRows = await db.select().from(itemOutletPrices);
      let outletRowsUpdated = 0;
      for (const row of outletRows) {
        const item = inScope.get(row.itemId);
        if (!item)
          continue;
        const effectiveOriginal = row.originalPrice ?? item.originalPrice;
        if (effectiveOriginal !== args.originalPrice)
          continue;
        if (row.salePrice !== args.newSalePrice) {
          await db.update(itemOutletPrices).set({ salePrice: args.newSalePrice }).where(eq(itemOutletPrices.id, row.id));
          outletRowsUpdated += 1;
        }
      }
      ctx.invalidateQueries();
      return {
        ok: true,
        itemsUpdated,
        cityRowsUpdated,
        outletRowsUpdated
      };
    }
  }),
  adminSavePaymentMethod: defineAction({
    description: "Creates or updates a payment method (QRIS/bank/e-wallet) with account name, number, and instructions (admin).",
    request: object({
      token: string2().min(1).max(200),
      id: number2().int().positive().optional(),
      name: string2().trim().min(2).max(50),
      type: _enum(["qris", "bank", "ewallet"]),
      accountName: string2().trim().max(80).default(""),
      accountNumber: string2().trim().max(60).default(""),
      instructions: string2().trim().max(300).default(""),
      isActive: boolean2().default(true)
    }),
    response: object({ id: number2() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const values = {
        name: args.name,
        type: args.type,
        accountName: args.accountName,
        accountNumber: args.accountNumber,
        instructions: args.instructions,
        isActive: args.isActive
      };
      if (args.id) {
        await db.update(paymentMethods).set(values).where(eq(paymentMethods.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const inserted = await db.insert(paymentMethods).values({ ...values, sortOrder: 99 }).returning({ id: paymentMethods.id });
      const method = inserted[0];
      if (!method)
        throw new Error("Gagal menyimpan metode pembayaran.");
      ctx.invalidateQueries();
      return { id: method.id };
    }
  }),
  adminDeletePaymentMethod: defineAction({
    description: "Deletes a payment method (admin).",
    request: object({
      token: string2().min(1).max(200),
      methodId: number2().int().positive()
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      await db.delete(paymentMethods).where(eq(paymentMethods.id, args.methodId));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminUpdateOrderStatus: defineAction({
    description: "Updates an order's status (pending/processing/done/cancelled) (admin).",
    request: object({
      token: string2().min(1).max(200),
      orderId: number2().int().positive(),
      status: _enum(["pending", "processing", "done", "cancelled"])
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      await db.update(orders).set({ status: args.status }).where(eq(orders.id, args.orderId));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminSaveSettings: defineAction({
    description: "Saves the admin WhatsApp number (order destination), the price-sync note shown in the catalog, and the global store open/closed switch (admin).",
    request: object({
      token: string2().min(1).max(200),
      adminWhatsapp: string2().trim().min(9).max(20),
      priceSyncNote: string2().trim().max(400),
      storeOpen: boolean2().default(true)
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      await setSetting(db, "admin_whatsapp", args.adminWhatsapp.replace(/[^0-9]/g, ""));
      await setSetting(db, "price_sync_note", args.priceSyncNote);
      await setSetting(db, "store_open", args.storeOpen ? "1" : "0");
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  adminSaveAppearance: defineAction({
    description: "Saves the storefront appearance settings (admin): store name and tagline, the welcome/opening message (title, body, button label), the promo banner text, the accent color, the catalog layout (grid or list), and whether struck-through original prices are shown. Changes apply to the customer catalog immediately.",
    request: object({
      token: string2().min(1).max(200),
      storeName: string2().trim().min(2).max(60),
      storeTagline: string2().trim().max(160).default(""),
      welcomeTitle: string2().trim().min(3).max(120),
      welcomeMessage: string2().trim().max(600).default(""),
      welcomeButton: string2().trim().min(2).max(40),
      promoText: string2().trim().max(200).default(""),
      accentColor: string2().trim().regex(/^#[0-9a-fA-F]{6}$/, "Warna harus format hex, contoh #1e3a5f"),
      theme: _enum(THEME_IDS).default("navy"),
      catalogLayout: _enum(["grid", "list"]),
      showOriginalPrice: boolean2().default(true)
    }),
    response: okResponse,
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      await setSetting(db, "store_name", args.storeName);
      await setSetting(db, "store_tagline", args.storeTagline);
      await setSetting(db, "welcome_title", args.welcomeTitle);
      await setSetting(db, "welcome_message", args.welcomeMessage);
      await setSetting(db, "welcome_button", args.welcomeButton);
      await setSetting(db, "promo_text", args.promoText);
      await setSetting(db, "theme", args.theme);
      await setSetting(db, "accent_color", args.theme === "custom" ? args.accentColor.toLowerCase() : THEME_ACCENTS[args.theme]);
      await setSetting(db, "catalog_layout", args.catalogLayout);
      await setSetting(db, "show_original_price", args.showOriginalPrice ? "1" : "0");
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  refreshPrices: defineAction({
    description: "Live price sync (admin): searches the web for each brand's currently published menu prices, distills the results, and updates the matching items' original (brand) prices. Records when the check ran and how many items were updated. Brands publish no public price API, so this is a best-effort check against published menu/delivery listings \u2014 items whose price cannot be confirmed keep their previous value.",
    request: object({ token: string2().min(1).max(200) }),
    response: object({
      checkedAt: string2(),
      updatedCount: number2(),
      checkedBrands: number2()
    }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const brandRows = await db.select().from(brands).orderBy(asc(brands.sortOrder), asc(brands.id));
      const itemRows = await db.select().from(menuItems);
      let updatedCount = 0;
      let checkedBrands = 0;
      for (const brand of brandRows) {
        const brandItems = itemRows.filter((i) => i.brandId === brand.id);
        if (brandItems.length === 0)
          continue;
        try {
          const searchResult = await ctx.tool.web_search(`daftar harga menu ${brand.name} terbaru harga resmi`);
          const rawContent = searchResult?.content ?? searchResult;
          const searchText = (typeof rawContent === "string" ? rawContent : JSON.stringify(rawContent)).slice(0, 12000);
          const found = await ctx.inference.complete(`Ekstrak harga menu ${brand.name} dari hasil pencarian web di bawah ini. Ambil harga (dalam Rupiah, angka saja tanpa titik) hanya untuk menu-menu berikut dan hanya bila harga persisnya disebut jelas di hasil pencarian: ${brandItems.map((i) => i.name).join("; ")}. Abaikan menu yang harganya tidak disebut.

Hasil pencarian:
${searchText}`, {
            schema: object({
              prices: array(object({
                name: string2(),
                price: number2()
              }))
            })
          });
          checkedBrands += 1;
          for (const p of found.prices) {
            const item = brandItems.find((i) => i.name.toLowerCase() === p.name.trim().toLowerCase());
            if (item && Number.isFinite(p.price) && p.price >= 1000 && p.price <= 1e6 && p.price !== item.originalPrice) {
              await db.update(menuItems).set({ originalPrice: Math.round(p.price) }).where(eq(menuItems.id, item.id));
              item.originalPrice = Math.round(p.price);
              updatedCount += 1;
            }
          }
        } catch {}
      }
      const checkedAt = new Date().toISOString();
      await setSetting(db, "price_checked_at", checkedAt);
      ctx.invalidateQueries();
      return { checkedAt, updatedCount, checkedBrands };
    }
  })
};
export {
  Actions
};
