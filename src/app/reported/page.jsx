import { Brand } from "@/components/Brand";

export default function ReportedPage() {
  return <main className="receiver"><Brand /><div className="cup">☕</div><p className="eyebrow">Session closed</p><h1>This transfer was reported.</h1><p>The active peer connection has been closed. No file content was stored by CoffeeShare.</p><a className="button" href="/">Return home</a></main>;
}
