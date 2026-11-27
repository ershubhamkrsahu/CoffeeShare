import { mkdir, readFile, writeFile, chmod } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, normalize, resolve } from "node:path";
import { createHash } from "node:crypto";

const projectId = "prj_Q23z0rurX9avkSS6jBMPiRlma1V0";
const teamId = "team_3EdP7s0z2FiIuOxVfK4Qv78v";
const outputRoot = resolve("recovered");
const authPath = join(
  homedir(),
  ".local/share/com.vercel.cli/auth.json",
);

const { token } = JSON.parse(await readFile(authPath, "utf8"));
if (!token) throw new Error(`No Vercel token found in ${authPath}`);

async function api(path) {
  const response = await fetch(`https://api.vercel.com${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`${response.status} ${response.statusText}: ${detail}`);
  }
  return response;
}

const deploymentsResponse = await api(
  `/v6/deployments?projectId=${projectId}&teamId=${teamId}&target=production&limit=20`,
);
const { deployments = [] } = await deploymentsResponse.json();
const deployment = deployments.find((item) => item.readyState === "READY");
if (!deployment) throw new Error("No successful production deployment was found.");

console.log(`Recovering deployment ${deployment.uid} (${deployment.url})`);

await mkdir(outputRoot, { recursive: true });
await writeFile(
  join(outputRoot, "deployment-metadata.json"),
  JSON.stringify(
    {
      uid: deployment.uid,
      url: deployment.url,
      created: deployment.created,
      meta: deployment.meta,
    },
    null,
    2,
  ),
);
let downloaded = 0;
let skipped = 0;

async function recover(entries, parent = "") {
  for (const entry of entries) {
    const relativePath = normalize(join(parent, entry.name));
    const destination = resolve(outputRoot, relativePath);
    if (!destination.startsWith(`${outputRoot}/`)) {
      throw new Error(`Unsafe deployment path: ${relativePath}`);
    }

    if (entry.type === "directory") {
      await mkdir(destination, { recursive: true });
      await recover(entry.children ?? [], relativePath);
      continue;
    }

    if (entry.type !== "file" || !entry.uid) {
      skipped += 1;
      console.warn(`Skipping ${entry.type}: ${relativePath}`);
      continue;
    }

    const fileResponse = await api(
      `/v8/deployments/${deployment.uid}/files/${entry.uid}?teamId=${teamId}`,
    );
    const bytes = new Uint8Array(await fileResponse.arrayBuffer());
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, bytes);
    if (entry.mode) await chmod(destination, entry.mode & 0o777);
    downloaded += 1;
    console.log(`Downloaded ${relativePath}`);
  }
}

async function recoverPublicDeployment() {
  const origin = "https://coffee-share-ebon.vercel.app";
  const queue = [
    new URL("/", origin),
    new URL("/reported", origin),
    new URL("/download/dGVzdA", origin),
  ];
  const queued = new Set(queue.map((url) => url.href));
  const visited = new Set();
  const publicRoot = join(outputRoot, "public-app");
  const textTypes = ["text/", "javascript", "json", "xml", "svg"];

  function enqueue(candidate, base) {
    try {
      if (candidate.includes("${") || candidate.startsWith("data:")) return;
      const url = new URL(candidate.replaceAll("\\u0026", "&"), base);
      if (url.origin !== origin || !["http:", "https:"].includes(url.protocol)) return;
      url.hash = "";
      if (queued.size >= 5000 || queued.has(url.href)) return;
      queued.add(url.href);
      queue.push(url);
    } catch {
      // Ignore text fragments that only resemble URLs.
    }
  }

  function destinationFor(url, contentType) {
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    if (!pathname.split("/").at(-1).includes(".")) {
      pathname += contentType.includes("text/html") ? ".html" : ".bin";
    }
    const suffix = url.search
      ? `__query_${createHash("sha256").update(url.search).digest("hex").slice(0, 16)}`
      : "";
    return resolve(publicRoot, `.${normalize(pathname)}${suffix}`);
  }

  while (queue.length) {
    const url = queue.shift();
    if (visited.has(url.href)) continue;
    visited.add(url.href);

    const response = await fetch(url, { redirect: "follow" });
    if (!response.ok) {
      skipped += 1;
      console.warn(`Skipping ${response.status}: ${url.pathname}`);
      continue;
    }

    const contentType = response.headers.get("content-type") ?? "application/octet-stream";
    const bytes = new Uint8Array(await response.arrayBuffer());
    const destination = destinationFor(url, contentType);
    if (!destination.startsWith(`${publicRoot}/`)) {
      throw new Error(`Unsafe public path: ${url.pathname}`);
    }
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, bytes);
    downloaded += 1;
    console.log(`Downloaded ${url.pathname}${url.search}`);

    if (!textTypes.some((type) => contentType.includes(type))) continue;
    const body = new TextDecoder().decode(bytes);
    const patterns = [
      /(?:src|href)=["']([^"']+)["']/g,
      /url\(\s*["']?([^"')]+)["']?\s*\)/g,
      /["'`](\/_next\/static\/[^"'`\\\s)]+)["'`]/g,
      /sourceMappingURL=([^\s*]+)/g,
    ];
    for (const pattern of patterns) {
      for (const match of body.matchAll(pattern)) enqueue(match[1], url);
    }

    if (url.pathname.endsWith(".js") || url.pathname.endsWith(".css")) {
      enqueue(`${url.pathname}.map`, url);
    }
  }

  await writeFile(
    join(outputRoot, "public-recovery-urls.json"),
    JSON.stringify([...visited], null, 2),
  );
}

try {
  const treeResponse = await api(
    `/v6/deployments/${deployment.uid}/files?teamId=${teamId}`,
  );
  const tree = await treeResponse.json();
  await writeFile(
    join(outputRoot, "deployment-file-tree.json"),
    JSON.stringify(tree, null, 2),
  );
  const entries = Array.isArray(tree) ? tree : tree.files ?? [];
  await recover(entries);
} catch (error) {
  if (!String(error).includes("File tree not found")) throw error;
  console.warn("No source file tree retained; recovering public deployment assets instead.");
  await recoverPublicDeployment();
}

console.log(`Recovery complete: ${downloaded} files downloaded, ${skipped} skipped.`);
