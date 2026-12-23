var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/bundle-sk1Yto/strip-cf-connecting-ip-header.js
function stripCfConnectingIPHeader(input, init) {
  const request = new Request(input, init);
  request.headers.delete("CF-Connecting-IP");
  return request;
}
__name(stripCfConnectingIPHeader, "stripCfConnectingIPHeader");
globalThis.fetch = new Proxy(globalThis.fetch, {
  apply(target, thisArg, argArray) {
    return Reflect.apply(target, thisArg, [
      stripCfConnectingIPHeader.apply(null, argArray)
    ]);
  }
});

// src/index.js
var ORIGINS = ["https://qaziforextips.com", "https://www.qaziforextips.com"];
var MAX = 4e5;
var PER_DAY = 25;
var PATH = /^\/([0-9a-f-]{36})\/([0-9]{13})\.webp$/;
function reply(req, status, obj) {
  const o = req.headers.get("Origin") || "", h = { "Content-Type": "application/json", "Vary": "Origin", "Cache-Control": "no-store" };
  if (ORIGINS.includes(o)) {
    h["Access-Control-Allow-Origin"] = o;
    h["Access-Control-Allow-Methods"] = "PUT, DELETE, OPTIONS";
    h["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
    h["Access-Control-Max-Age"] = "86400";
  }
  return new Response(status === 204 ? null : JSON.stringify(obj || {}), { status, headers: h });
}
__name(reply, "reply");
async function sb(env, path, auth, body) {
  const r = await fetch(env.SB_URL + path, { method: body ? "POST" : "GET", headers: { apikey: env.SB_KEY, Authorization: auth, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : void 0 });
  return r.ok ? r.json() : null;
}
__name(sb, "sb");
var src_default = {
  async fetch(req, env) {
    try {
      if (req.method === "OPTIONS")
        return reply(req, 204);
      const m = new URL(req.url).pathname.match(PATH);
      if (!m || req.method !== "PUT" && req.method !== "DELETE")
        return reply(req, 404, { error: "not found" });
      const auth = req.headers.get("Authorization") || "";
      if (!/^Bearer .{20,}/.test(auth))
        return reply(req, 401, { error: "login required" });
      const u = await sb(env, "/auth/v1/user", auth);
      if (!u || !u.id)
        return reply(req, 401, { error: "login required" });
      const key = m[1] + "/" + m[2] + ".webp";
      if (req.method === "DELETE") {
        if (u.id !== m[1]) {
          const role = await sb(env, "/rest/v1/rpc/cm_role", auth, {});
          if (!role)
            return reply(req, 403, { error: "not allowed" });
        }
        await env.PICS.delete(key);
        return reply(req, 200, { ok: true });
      }
      if (u.id !== m[1])
        return reply(req, 403, { error: "not allowed" });
      const now = Date.now();
      if (Math.abs(now - +m[2]) > 864e5)
        return reply(req, 400, { error: "bad name" });
      if (+(req.headers.get("Content-Length") || 0) > MAX)
        return reply(req, 413, { error: "too big" });
      const day = await env.PICS.list({ prefix: u.id + "/", startAfter: u.id + "/" + (now - 864e5), limit: PER_DAY });
      if (day.objects.length >= PER_DAY)
        return reply(req, 429, { error: "daily limit" });
      const buf = await req.arrayBuffer(), b = new Uint8Array(buf);
      if (b.length > MAX)
        return reply(req, 413, { error: "too big" });
      const tag = /* @__PURE__ */ __name((i) => String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]), "tag");
      if (b.length < 16 || tag(0) !== "RIFF" || tag(8) !== "WEBP")
        return reply(req, 415, { error: "webp only" });
      const put = await env.PICS.put(key, buf, { onlyIf: { etagDoesNotMatch: "*" }, httpMetadata: { contentType: "image/webp", cacheControl: "public, max-age=31536000, immutable" } });
      if (!put)
        return reply(req, 409, { error: "exists" });
      return reply(req, 200, { ok: true, path: key });
    } catch (e) {
      return reply(req, 500, { error: "server" });
    }
  }
};

// ../../.npm/_npx/33c29b387f246335/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../.npm/_npx/33c29b387f246335/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-sk1Yto/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = src_default;

// ../../.npm/_npx/33c29b387f246335/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-sk1Yto/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof __Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
__name(__Facade_ScheduledController__, "__Facade_ScheduledController__");
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = (request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    };
    #dispatcher = (type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    };
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
