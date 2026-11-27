# CoffeeShare ☕

CoffeeShare lets people share files directly between browsers. The sender and
receiver connect over WebRTC, so file contents do not pass through CoffeeShare
servers or get stored in a cloud bucket.

> **Recovery status:** This project was reconstructed from the CoffeeShare
> production deployment on Vercel after its original GitHub account became
> unavailable. The original compiled deployment is preserved under
> [`recovery/production-build`](recovery/production-build) for reference. The
> maintained application is the editable Next.js source under [`src`](src).

## How sharing works

1. Choose one or more files in the browser.
2. CoffeeShare creates a share link containing the sender's peer ID and an
   optional encryption key in the URL fragment.
3. Keep the sender tab open and share the link with the recipient.
4. The recipient connects directly to the sender and downloads the selected
   files over an encrypted WebRTC data channel.

The URL fragment is not sent in HTTP requests. The server supplies signaling
and ICE configuration, but it does not receive file contents.

## Current features

- Drag and drop or browse for multiple files
- Direct browser-to-browser transfer using PeerJS and WebRTC
- AES-GCM encryption with the key carried in the URL fragment
- Optional transfer password and burn-after-reading mode
- Transfer progress and receiver download flow
- STUN by default, with optional TURN relay configuration
- Responsive interface inspired by the recovered Bauhaus design

The archived production build also contains the historical chat, call,
collaborative game, and dashboard bundles. Those features are preserved as
recovery evidence; they are not yet reimplemented in the editable source tree.

## Tech stack

- Next.js App Router and React
- PeerJS and WebRTC data channels
- Web Crypto API (AES-GCM)
- Bun for dependency management and local scripts
- Vercel for deployment

## Run locally

Requirements: Bun and Node.js 20 or later.

```bash
bun install
bun run check
bun run dev
```

Open <http://localhost:3000>. To create and run a production build:

```bash
bun run build
bun run start
```

## Optional TURN configuration

CoffeeShare works with public STUN servers without credentials. For networks
that block direct peer connections, add TURN settings to a local `.env.local`
file or the Vercel project environment:

```dotenv
TURN_URL=turn:turn.example.com:3478
TURN_USERNAME=your-username
TURN_CREDENTIAL=your-secret
```

The previous deployment used `METERED_TURN_API_KEY`, but Vercel did not allow
that sensitive value to be exported during recovery. Create a fresh credential
if you want to use that provider. Never commit `.env.local` or paste secrets
into source files.

## Repository layout

```text
src/
├── app/                 Pages, layouts, styles, and API route handlers
│   ├── api/             ICE and sender-session endpoints
│   ├── download/[slug]/ Recipient route
│   └── reported/        Reported-session route
├── components/          Shared interface components
├── context/             PeerJS lifecycle provider
├── hooks/               Sender and receiver transfer logic
└── lib/                 Encryption, protocol, encoding, and formatting

public/                  Public images and static files
recovery/production-build/  Captured production output for reference
scripts/                 Source and API contract checks
docs/                    Recovery notes and architecture records
```

## Security and privacy

- File bytes travel directly between peers; CoffeeShare does not upload them.
- The encryption key is kept in the URL fragment, outside normal HTTP requests.
- TURN credentials stay in server-side environment variables.
- The recovery repository excludes local environment files and Vercel metadata.
- The historical TURN API key was not recoverable and must be rotated or
  replaced before using a managed TURN service.

## License

BSD 3-Clause. See [`LICENSE`](LICENSE).
