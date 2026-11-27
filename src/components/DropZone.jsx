"use client";

import { FolderOpen, Plus } from "lucide-react";
import { useRef, useState } from "react";

export function DropZone({ onFiles }) {
  const input = useRef(null);
  const [active, setActive] = useState(false);
  const accept = (list) => onFiles(Array.from(list || []));
  return <div
    id="share"
    className={`drop-zone ${active ? "active" : ""}`}
    onClick={() => input.current?.click()}
    onDragOver={(event) => { event.preventDefault(); setActive(true); }}
    onDragLeave={() => setActive(false)}
    onDrop={(event) => { event.preventDefault(); setActive(false); accept(event.dataTransfer.files); }}
    role="button"
    tabIndex={0}
    onKeyDown={(event) => event.key === "Enter" && input.current?.click()}
  >
    <input ref={input} hidden multiple type="file" onChange={(event) => accept(event.target.files)} />
    <span className="drop-icon"><Plus size={42} strokeWidth={4} /></span>
    <strong>{active ? "Drop it here" : "Share files"}</strong>
    <span>Click or drag & drop</span>
    <span className="folder-label"><FolderOpen size={17} /> Files remain on your device</span>
  </div>;
}
