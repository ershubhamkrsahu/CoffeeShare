import { randomBytes } from "node:crypto";

export default function handler(request, response) {
  if (request.method !== "POST") {
    return response.status(405).json({ error: "Method not allowed" });
  }

  const uploaderPeerID = request.body?.uploaderPeerID;
  if (typeof uploaderPeerID !== "string" || uploaderPeerID.length === 0) {
    return response.status(400).json({ error: "uploaderPeerID is required" });
  }

  // The recovered client encodes the peer ID directly in its short URL. These
  // compatibility values keep its renewal lifecycle operational without
  // storing user files or identifiers on the server.
  return response.status(201).json({
    secret: randomBytes(24).toString("base64url"),
    longSlug: randomBytes(16).toString("base64url"),
    shortSlug: Buffer.from(uploaderPeerID).toString("base64url"),
  });
}
