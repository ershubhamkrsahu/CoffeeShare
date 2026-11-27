import { File, X } from "lucide-react";
import { formatBytes } from "@/lib/format";

export function FileList({ files, onRemove }) {
  return <div className="file-list">{files.map((file, index) => <div className="file-row" key={`${file.name}-${index}`}><File /><div><strong>{file.name}</strong><span>{formatBytes(file.size)}</span></div>{onRemove && <button aria-label={`Remove ${file.name}`} onClick={() => onRemove(index)}><X /></button>}</div>)}</div>;
}
