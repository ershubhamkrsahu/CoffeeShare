# CoffeeShare ☕

CoffeeShare lets people share files directly between browsers. The sender and
receiver connect over WebRTC, so file contents do not pass through CoffeeShare
servers or get stored in a cloud bucket.

> CoffeeShare was recovered and rebuilt from its Vercel production deployment
> after the previous GitHub account was suspended. The maintained application
> is the editable Next.js source under [`src`](src).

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
- Responsive interface inspired by CoffeeShare's Bauhaus visual style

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

Never commit `.env.local` or paste secrets into source files.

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
scripts/                 Source and API contract checks
```

## Security and privacy

- File bytes travel directly between peers; CoffeeShare does not upload them.
- The encryption key is kept in the URL fragment, outside normal HTTP requests.
- TURN credentials stay in server-side environment variables.
- Local environment files, Vercel metadata, and build output are excluded from
  Git.

## License

BSD 3-Clause. See [`LICENSE`](LICENSE).
