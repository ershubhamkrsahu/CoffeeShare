import ice from "../api/ice.js";
import create from "../api/create.js";
import renew from "../api/renew.js";
import destroy from "../api/destroy.js";
import analytics from "../api/analytics.js";
import transfers from "../api/transfers.js";
import deleteTransfer from "../api/transfers/[id].js";

function invoke(handler, request) {
  const result = { statusCode: 200, body: null };
  const response = {
    status(code) {
      result.statusCode = code;
      return response;
    },
    json(body) {
      result.body = body;
      return result;
    },
  };
  handler(request, response);
  return result;
}

const cases = [
  ["ice", ice, { method: "POST" }, 200],
  ["create", create, { method: "POST", body: { uploaderPeerID: "peer-test" } }, 201],
  ["renew", renew, { method: "POST" }, 200],
  ["destroy", destroy, { method: "POST" }, 200],
  ["analytics", analytics, { method: "GET" }, 200],
  ["transfers", transfers, { method: "GET" }, 200],
  ["delete transfer", deleteTransfer, { method: "DELETE", query: { id: "1" } }, 200],
];

for (const [name, handler, request, expected] of cases) {
  const result = invoke(handler, request);
  if (result.statusCode !== expected) {
    throw new Error(`${name} returned ${result.statusCode}; expected ${expected}`);
  }
}

const rejected = invoke(create, { method: "GET" });
if (rejected.statusCode !== 405) throw new Error("create must reject GET requests");

console.log("API contract checks passed.");
