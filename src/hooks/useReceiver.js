"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePeer } from "@/context/PeerContext";
import { decryptChunk, importTransferKey } from "@/lib/crypto";
import { MessageType } from "@/lib/protocol";

export function useReceiver(senderId) {
  const { peer, error: peerError } = usePeer();
  const [connection, setConnection] = useState(null);
  const [files, setFiles] = useState([]);
  const [passwordRequired, setPasswordRequired] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Connecting to sender…");
  const chunks = useRef(new Map());
  const key = useRef(null);
  const filesRef = useRef([]);

  useEffect(() => {
    const fragment = location.hash.slice(1);
    if (fragment) importTransferKey(fragment).then((value) => { key.current = value; }).catch(() => setError("Invalid encryption key"));
  }, []);

  useEffect(() => {
    if (!peer || !senderId) return;
    const next = peer.connect(senderId, { reliable: true });
    setConnection(next);
    next.on("open", () => {
      setStatus("Connected");
      next.send({ type: MessageType.REQUEST_INFO, browserName: navigator.userAgent, browserVersion: "", osName: navigator.platform, osVersion: "", mobileVendor: "", mobileModel: "" });
    });
    next.on("data", async (message) => {
      if (message.type === MessageType.PASSWORD_REQUIRED) {
        setPasswordRequired(true);
        if (message.errorMessage) setError(message.errorMessage);
      }
      if (message.type === MessageType.INFO) {
        filesRef.current = message.files;
        setFiles(message.files);
        setPasswordRequired(false);
        setError("");
      }
      if (message.type === MessageType.CHUNK) {
        const raw = key.current ? await decryptChunk(message.bytes, key.current) : message.bytes;
        const list = chunks.current.get(message.fileName) || [];
        list.push(new Uint8Array(raw));
        chunks.current.set(message.fileName, list);
        const file = filesRef.current.find((item) => item.fileName === message.fileName);
        if (file) setProgress(Math.min(1, (message.offset + raw.byteLength) / file.size));
        next.send({ type: MessageType.ACK, fileName: message.fileName, offset: message.offset, bytesReceived: raw.byteLength });
        if (message.final) {
          const blob = new Blob(list, { type: file?.type || "application/octet-stream" });
          const anchor = document.createElement("a");
          anchor.href = URL.createObjectURL(blob);
          anchor.download = message.fileName;
          anchor.click();
          setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
          next.send({ type: MessageType.DONE });
          setStatus("Download complete");
        }
      }
      if (message.type === MessageType.ERROR) setError(message.error);
    });
    next.on("error", (event) => setError(event.message));
    return () => next.close();
  }, [peer, senderId]);

  const submitPassword = useCallback((password) => {
    connection?.send({ type: MessageType.USE_PASSWORD, password });
  }, [connection]);
  const start = useCallback((file) => {
    chunks.current.set(file.fileName, []);
    setProgress(0);
    setStatus(`Downloading ${file.fileName}`);
    connection?.send({ type: MessageType.START, fileName: file.fileName, offset: 0 });
  }, [connection]);

  return { files, passwordRequired, error: error || peerError, progress, status, submitPassword, start };
}
