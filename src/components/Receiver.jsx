"use client";

import { Download, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { useReceiver } from "@/hooks/useReceiver";
import { formatBytes } from "@/lib/format";

export function Receiver({ senderId }) {
  const { files, passwordRequired, error, progress, status, submitPassword, start } = useReceiver(senderId);
  const [password, setPassword] = useState("");
  return <main className="receiver"><div className="cup">☕</div><p className="eyebrow">Encrypted peer transfer</p><h1>{files.length ? "Your files are ready." : status}</h1>{error && <div className="error">{error}</div>}{passwordRequired && <form className="password-form" onSubmit={(event) => { event.preventDefault(); submitPassword(password); }}><LockKeyhole /><input autoFocus type="password" placeholder="Transfer password" value={password} onChange={(event) => setPassword(event.target.value)} /><button className="button">Unlock</button></form>}<div className="download-list">{files.map((file) => <button key={file.fileName} onClick={() => start(file)}><span><strong>{file.fileName}</strong><small>{formatBytes(file.size)}</small></span><Download /></button>)}</div>{progress > 0 && <div className="progress large"><span style={{ width: `${progress * 100}%` }} /></div>}<a href="/">Share another file →</a></main>;
}
