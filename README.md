# CoffeeShare ☕

CoffeeShare is a recovered peer-to-peer file-sharing application. Files move
directly between browsers over WebRTC; the application server only supplies
connection configuration and compatibility endpoints.

## Recovered features

- Sender and receiver flows for direct browser-to-browser transfers
- AES-GCM encrypted chunks with the key held in the URL fragment
- Password-protected and burn-after-reading sessions
- Folder selection, multi-file ZIP downloads, pause/resume, and progress
- Peer-to-peer chat, voice/video calls, and collaborative mini-games
- Responsive Bauhaus-inspired interface and light/dark themes
- Optional TURN relay configuration for restrictive networks

## Project structure

```text
src/
├── app/                 Next.js pages and API route handlers
│   ├── api/             ICE and session lifecycle endpoints
│   ├── download/[slug]/ Receiver route
│   └── reported/        Closed-session route
├── components/          Reusable sender and receiver UI
├── context/             Shared PeerJS lifecycle
├── hooks/               Sender and receiver transfer pipelines
└── lib/                 Crypto, protocol, encoding, and formatting

public/                  Maintained public assets
recovery/production-build/  Immutable artifacts recovered from Vercel
scripts/                 Source and API contract validation
docs/                    Recovery evidence and architecture notes
```

## Local development with Bun

```bash
bun install
bun run check
bun run dev
```

Create a production build with `bun run build`.

Copy `.env.example` to `.env.local` if TURN credentials are available. The
application falls back to public Google STUN servers without them.

## Recovery notes

The original GitHub account was unavailable. This repository was reconstructed
from the owner's production Vercel deployment. Vercel retained compiled Next.js
client assets but not the original Git source tree or source maps. The immutable
production evidence is preserved under `recovery/production-build`; the
deployable application is rebuilt as maintainable source under `src`.

No environment secret is committed. The prior `METERED_TURN_API_KEY` could not
be exported by Vercel and must be replaced if managed TURN service is required.

## License

BSD-3-Clause, matching the recovered project's published metadata.
