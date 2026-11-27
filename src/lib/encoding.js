export function encodePeerId(peerId) {
  return btoa(peerId).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function decodePeerId(value) {
  try {
    const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
    return atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
  } catch {
    return null;
  }
}
