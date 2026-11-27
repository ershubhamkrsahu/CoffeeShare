import { randomBytes } from "node:crypto";

export async function POST(request) {
  const { uploaderPeerID } = await request.json();
  if (!uploaderPeerID) return Response.json({ error: "uploaderPeerID is required" }, { status: 400 });
  return Response.json({ secret: randomBytes(24).toString("base64url"), longSlug: randomBytes(16).toString("base64url"), shortSlug: Buffer.from(uploaderPeerID).toString("base64url") }, { status: 201 });
}
