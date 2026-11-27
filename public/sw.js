const downloads = new Map();

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("message", (event) => {
  if (event.data === "ping") return;
  const port = event.ports[0];
  if (!port) return;
  const data = event.data;
  const stream = new ReadableStream({
    start(controller) {
      port.onmessage = ({ data: chunk }) => {
        if (chunk === "end") controller.close();
        else if (chunk === "abort") controller.error(new Error("Download aborted"));
        else controller.enqueue(chunk);
      };
    },
    cancel() {
      port.postMessage({ abort: true });
    },
  });
  downloads.set(data.url, { data, port, stream });
  port.postMessage({ download: data.url });
});

self.addEventListener("fetch", (event) => {
  const download = downloads.get(event.request.url);
  if (!download) return;
  downloads.delete(event.request.url);
  const headers = new Headers({
    "Content-Type": "application/octet-stream",
    "Content-Security-Policy": "default-src 'none'",
  });
  if (download.data.size) headers.set("Content-Length", download.data.size);
  if (download.data.filename) {
    const name = encodeURIComponent(download.data.filename);
    headers.set("Content-Disposition", `attachment; filename*=UTF-8''${name}`);
  }
  event.respondWith(new Response(download.stream, { headers }));
});
