"use client";

import { Check, Copy, Link2, Users } from "lucide-react";
import { useState } from "react";
import { useSender } from "@/hooks/useSender";
import { FileList } from "./FileList";

export function ShareSession({ files, password, burnAfterReading, onCancel }) {
  const { shareUrl, status, progress, connections, error } = useSender(files, password, burnAfterReading);
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 1600); };
  return <section className="session panel"><div className="eyebrow"><span className="live-dot" /> Live transfer</div><h1>Your secure link is brewing.</h1><p>Keep this tab open while the receiver downloads directly from your browser.</p>{error && <div className="error">{error}</div>}<FileList files={files} /><div className="share-link"><Link2 /><input readOnly value={shareUrl || "Creating encrypted link…"} /><button disabled={!shareUrl} onClick={copy}>{copied ? <Check /> : <Copy />}</button></div><div className="session-stats"><span><Users /> {connections} connected</span><strong>{status}</strong></div><div className="progress"><span style={{ width: `${progress * 100}%` }} /></div><button className="button secondary" onClick={onCancel}>Stop sharing</button></section>;
}
