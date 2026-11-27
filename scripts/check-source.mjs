import { access, readFile } from "node:fs/promises";

const required = [
  "src/app/layout.jsx",
  "src/app/page.jsx",
  "src/app/download/[slug]/page.jsx",
  "src/app/globals.css",
  "src/components/DropZone.jsx",
  "src/components/ShareSession.jsx",
  "src/components/Receiver.jsx",
  "src/context/PeerContext.jsx",
  "src/hooks/useSender.js",
  "src/hooks/useReceiver.js",
  "src/lib/crypto.js",
  "src/lib/protocol.js",
  "src/app/api/ice/route.js",
];

for (const file of required) await access(new URL(`../${file}`, import.meta.url));
const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
for (const dependency of ["next", "react", "react-dom", "peerjs"]) {
  if (!packageJson.dependencies[dependency]) throw new Error(`Missing dependency: ${dependency}`);
}
console.log("Source structure checks passed.");
