# VYBE — Immersive Booking Platform

> Don't just book it. Experience it.

VYBE is a unified booking platform concept for movies, sports, live events, flights, dining, and attractions. Its defining experience is interactive venue exploration, including 3D seating and seat-view previews where suitable venue data is available.

## Current status

This repository contains the **frontend foundation**. It is an early-stage UI scaffold, not a production booking system.

- React + TypeScript + Vite
- Responsive landing page and category discovery
- Starter route structure
- No backend, real authentication, inventory locking, or payment processing yet
- Booking interactions will initially use mock data and simulated checkout

## Requirements

- Node.js LTS (includes npm)
- Git
- VS Code recommended

## Run locally

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Production build

```bash
cd frontend
npm run build
npm run preview
```

## Repository layout

```text
vybe-booking-platform/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── data/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   └── package.json
├── assets/
│   ├── 3d-models/
│   ├── textures/
│   └── design-references/
├── documentation/
│   ├── architecture/
│   ├── design/
│   └── api-contracts/
└── README.md
```

## Product areas

- Customer experience: discovery, venue exploration, selection, checkout, tickets
- Business portal: listings, schedules, inventory, pricing, media, 3D Studio
- Platform admin: approvals, moderation, users, bookings, commissions

## Initial MVP

1. Shared design system and discovery experience
2. Customer, owner, and administrator portal shells
3. Reusable 3D venue viewer
4. Cinema auditorium and stadium seating flows
5. Simulated checkout and digital ticket

## 3D experience integrity

The UI must clearly distinguish actual 3D models, 360° panoramas, and seat-view simulations. A simulated or approximate view must never be presented as a verified real-world view.

## Development principles

- Keep category-specific booking logic separate from shared platform components.
- Keep all booking and pricing decisions server-authoritative once a backend is introduced.
- Treat frontend route guards as UX only; enforce authorization on the server.
- Always provide an accessible 2D fallback for venue selection.
- Verify licensing and attribution before using venue models, photos, or textures.

## License

Project source code: MIT. Third-party media and 3D assets retain their own licenses; do not assume they are covered by this repository license.
