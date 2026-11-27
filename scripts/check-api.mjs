import { POST as ice } from "../src/app/api/ice/route.js";
import { POST as create } from "../src/app/api/create/route.js";
import { POST as renew } from "../src/app/api/renew/route.js";
import { POST as destroy } from "../src/app/api/destroy/route.js";

const cases = [
  ["ice", () => ice(), 200],
  ["create", () => create(new Request("http://local/api/create", { method: "POST", body: JSON.stringify({ uploaderPeerID: "peer-test" }) })), 201],
  ["renew", () => renew(), 200],
  ["destroy", () => destroy(), 200],
];

for (const [name, invoke, expected] of cases) {
  const response = await invoke();
  if (response.status !== expected) throw new Error(`${name} returned ${response.status}; expected ${expected}`);
  await response.json();
}

console.log("API contract checks passed.");
