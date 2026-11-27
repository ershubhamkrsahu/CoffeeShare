"use client";

import { useState } from "react";
import { Flame, LockKeyhole, Radio, ShieldCheck, Zap } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DropZone } from "@/components/DropZone";
import { FileList } from "@/components/FileList";
import { ShareSession } from "@/components/ShareSession";

export default function HomePage() {
  const [files, setFiles] = useState([]);
  const [password, setPassword] = useState("");
  const [burn, setBurn] = useState(false);
  const [sharing, setSharing] = useState(false);
  if (sharing) return <><Header /><ShareSession files={files} password={password} burnAfterReading={burn} onCancel={() => setSharing(false)} /><Footer /></>;
  return <><Header /><main><section className="hero"><div className="hero-copy"><p className="badge"><Radio size={16} /> Browser-to-browser engine</p><h1>Peer-to-peer <em>file sharing,</em> refined.</h1><p className="lede">Send directly over WebRTC with end-to-end encryption, optional one-time links, password locks, and no cloud storage.</p><div className="proof"><span><Zap /> Link ready in seconds</span><span><ShieldCheck /> AES-GCM encrypted</span><span><Flame /> One-time burn mode</span></div></div><div className="hero-action">{files.length === 0 ? <DropZone onFiles={setFiles} /> : <div className="selection panel"><p className="eyebrow">Ready to share</p><h2>{files.length} {files.length === 1 ? "file" : "files"} selected</h2><FileList files={files} onRemove={(index) => setFiles((value) => value.filter((_, item) => item !== index))} /><label><LockKeyhole /><input type="password" placeholder="Optional transfer password" value={password} onChange={(event) => setPassword(event.target.value)} /></label><label className="toggle"><input type="checkbox" checked={burn} onChange={(event) => setBurn(event.target.checked)} /><span /> Burn link after first download</label><div className="actions"><button className="button secondary" onClick={() => setFiles([])}>Cancel</button><button className="button" disabled={!files.length} onClick={() => setSharing(true)}>Start sharing</button></div></div>}</div></section><section id="features" className="features"><article className="blue"><Radio /><h2>Direct transfer</h2><p>Sender and receiver connect as peers. File bytes never pass through CoffeeShare infrastructure.</p></article><article className="red"><LockKeyhole /><h2>Zero-knowledge</h2><p>The encryption key lives after the URL hash and is never included in requests to Vercel.</p></article><article className="yellow"><Zap /><h2>Built for speed</h2><p>Chunked streaming and acknowledgements keep large transfers responsive under changing network conditions.</p></article></section><section id="security" className="security panel"><p className="eyebrow">Security model</p><h2>Nothing to upload. Nothing to retain.</h2><p>CoffeeShare coordinates the connection, then steps aside. WebRTC protects transport while AES-GCM protects every application chunk.</p></section></main><Footer /></>;
}
