"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import Peer from "peerjs";

const PeerContext = createContext(null);

export function PeerProvider({ children }) {
  const [peer, setPeer] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let instance;
    let cancelled = false;
    fetch("/api/ice", { method: "POST" })
      .then((response) => response.json())
      .then(({ host, path, iceServers }) => {
        if (cancelled) return;
        instance = new Peer({
          ...(host === "0.peerjs.com" ? {} : { host, path, secure: location.protocol === "https:" }),
          config: { iceServers },
          debug: 1,
        });
        instance.on("open", () => setPeer(instance));
        instance.on("error", (event) => setError(event.message || "Unable to initialize WebRTC"));
      })
      .catch((event) => setError(event.message));
    return () => {
      cancelled = true;
      instance?.destroy();
    };
  }, []);

  const value = useMemo(() => ({ peer, error }), [peer, error]);
  return <PeerContext.Provider value={value}>{children}</PeerContext.Provider>;
}

export function usePeer() {
  const context = useContext(PeerContext);
  if (!context) throw new Error("usePeer must be used inside PeerProvider");
  return context;
}
