"use client";

import { use } from "react";
import { Brand } from "@/components/Brand";
import { Receiver } from "@/components/Receiver";
import { decodePeerId } from "@/lib/encoding";

export default function DownloadPage({ params }) {
  const { slug } = use(params);
  const senderId = decodePeerId(slug);
  return <><header className="download-header"><Brand /></header>{senderId ? <Receiver senderId={senderId} /> : <main className="receiver"><h1>This share link is invalid.</h1><a href="/">Return home →</a></main>}</>;
}
