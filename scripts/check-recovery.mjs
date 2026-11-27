import { access, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const publicRoot = resolve(root, "public");
const pages = ["index.html", "reported.html", "download.html"];
const missing = [];

for (const page of pages) {
  const html = await readFile(resolve(publicRoot, page), "utf8");
  for (const match of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
    const pathname = match[1].split(/[?#]/)[0];
    if (
      pathname === "/" ||
      pathname.startsWith("/api/") ||
      pathname.startsWith("/download/")
    ) continue;
    try {
      await access(resolve(publicRoot, `.${decodeURIComponent(pathname)}`));
    } catch {
      missing.push(`${page}: ${pathname}`);
    }
  }
}

if (missing.length) {
  console.error("Missing recovered assets:\n" + missing.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Recovery integrity check passed for all HTML entry points.");
}
