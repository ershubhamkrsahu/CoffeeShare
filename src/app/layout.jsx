import "./globals.css";
import { PeerProvider } from "@/context/PeerContext";

export const metadata = {
  title: "CoffeeShare — Secure P2P file sharing",
  description: "Send encrypted files directly between browsers with WebRTC.",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body><PeerProvider>{children}</PeerProvider></body></html>;
}
