"use client";

import { useEffect, useMemo, useState } from "react";
import { usePeer } from "@/context/PeerContext";
import { CHUNK_SIZE, MessageType } from "@/lib/protocol";
import { createTransferKey, encryptChunk, exportTransferKey } from "@/lib/crypto";
import { encodePeerId } from "@/lib/encoding";

export function useSender(files, password, burnAfterReading) {
  const { peer, error: peerError } = usePeer();
  const [shareUrl, setShareUrl] = useState("");
  const [status, setStatus] = useState("Preparing secure link…");
  const [progress, setProgress] = useState(0);
  const [connections, setConnections] = useState(0);
  const fileMap = useMemo(() => new Map(files.map((file) => [file.name, file])), [files]);

  useEffect(() => {
    if (!peer?.id) return;
    let active = true;
    let transferKey;
    createTransferKey().then(async (key) => {
      transferKey = key;
      const exported = await exportTransferKey(key);
      if (active) setShareUrl(`${location.origin}/download/${encodePeerId(peer.id)}#${exported}`);
    });

    const handleConnection = (connection) => {
      setConnections((value) => value + 1);
      let authenticated = !password;
      connection.on("data", async (message) => {
        if (message.type === MessageType.REQUEST_INFO) {
          if (!authenticated) connection.send({ type: MessageType.PASSWORD_REQUIRED });
          else connection.send({ type: MessageType.INFO, files: files.map(({ name, size, type }) => ({ fileName: name, size, type })) });
        }
        if (message.type === MessageType.USE_PASSWORD) {
          authenticated = message.password === password;
          connection.send(authenticated
            ? { type: MessageType.INFO, files: files.map(({ name, size, type }) => ({ fileName: name, size, type })) }
            : { type: MessageType.PASSWORD_REQUIRED, errorMessage: "Invalid password" });
        }
        if (message.type === MessageType.START && authenticated) {
          const file = fileMap.get(message.fileName);
          if (!file) return connection.send({ type: MessageType.ERROR, error: "File not found" });
          setStatus(`Sending ${file.name}`);
          for (let offset = message.offset || 0; offset < file.size; offset += CHUNK_SIZE) {
            const end = Math.min(offset + CHUNK_SIZE, file.size);
            const raw = await file.slice(offset, end).arrayBuffer();
            const bytes = transferKey ? await encryptChunk(raw, transferKey) : new Uint8Array(raw);
            connection.send({ type: MessageType.CHUNK, fileName: file.name, offset, bytes, final: end === file.size });
            setProgress(end / file.size);
          }
        }
        if (message.type === MessageType.DONE) {
          setStatus("Transfer complete");
          if (burnAfterReading) peer.destroy();
        }
      });
      connection.on("close", () => setConnections((value) => Math.max(0, value - 1)));
    };
    peer.on("connection", handleConnection);
    return () => {
      active = false;
      peer.off("connection", handleConnection);
    };
  }, [peer, files, fileMap, password, burnAfterReading]);

  return { shareUrl, status, progress, connections, error: peerError };
}
