#!/bin/sh
# Make relay.mjs from the Cloudflare Worker source (same logic, Node stand-ins for the Cloudflare-only parts).
set -e; cd "$(dirname "$0")"
sed -e 's#import { connect } from "cloudflare:sockets";#import { connect, WebSocketPair, wsResponse, SseStream } from "./cfshim.mjs";#' \
    -e 's#const ts = new TransformStream(), w = ts.writable.getWriter(), te2 = new TextEncoder();#const ts = new SseStream(), w = ts, te2 = ts;#' \
    -e 's#return new Response(ts.readable, #return ts.response(#' \
    -e 's#return new Response(null, { status: 101, webSocket: pair\[0\] });#return wsResponse(pair[0]);#' ../feed-worker/src/index.js > relay.mjs
grep -q 'from "./cfshim.mjs"' relay.mjs && grep -q 'wsResponse(pair\[0\])' relay.mjs && grep -q 'new SseStream()' relay.mjs && grep -q 'return ts.response(' relay.mjs
