# Arcano — independent restaurant website concept

Run the Node.js server below to preview Arcano and use the reservation email form. The server uses the official Resend Node.js SDK and requires no build step. The supplied Lovable `index.tsx` contains route metadata and imports only; its referenced components were not supplied. This standalone implementation follows that metadata and section structure, rather than importing the missing React application.

- A custom SVG engraving inspired by Arcano’s stone arch forms the central collage graphic. A flat typographic wine seal continues the print motif in the wine chapter. No WebGL or Three.js is loaded.
- GSAP and ScrollTrigger reuse the repository's existing local libraries.
- Fonts: Cormorant Garamond and Manrope via Google Fonts, with system fallbacks.
- The logo and photographs are stored locally. Original Wix asset identifiers are documented in assets/SOURCES.md.
- The menu selections and mood descriptions are used for the design study. The form emails a copy of the selected date, time, and party size as a demo.
- Includes robots noindex,nofollow for this independent design study.
- The arch responds to hover and scroll, and links to the room explorer. Animations respect reduced-motion preferences.

## Reservation email setup

Set `RESEND_API_KEY` in `projects/arcano/.env` to a Resend sending key. Use `.env.example` if you need to create the file. The local server reads it on each submission, so you can save the key and retry the form without restarting. Git and the local HTTP server exclude the file.

```sh
pnpm install --frozen-lockfile
pnpm start
```

Open [the local Arcano site](http://127.0.0.1:8000/projects/arcano/). Use Node.js 22 or newer. For a test with the default `onboarding@resend.dev` sender, enter the email address associated with the Resend account. To send to guests, [verify a sending domain](https://resend.com/docs/dashboard/domains/introduction) and set `RESEND_FROM` to an address on that domain.

To manage the email copy in Resend, publish a template titled **Your Arcano reservation details** with string variables `DATE`, `TIME`, and `GUESTS`. Set `RESEND_TEMPLATE_ID` to the published template ID. Suggested copy:

> Here are the details you selected for your evening at Arcano.
>
> Date: {{{DATE}}}
> Time: {{{TIME}}} (Barcelona local time)
> Party: {{{GUESTS}}}
>
> This email is part of a university design study. No table has been booked.

With an empty template ID the server sends the built-in plain-text email.

### Vercel

Use the repository root as the Vercel project’s Root Directory. Vercel serves the landing pages and runs `api/arcano-reservations.mjs` as a Node.js Function. Set `RESEND_API_KEY` and `RESEND_FROM` under **Project Settings → Environment Variables** for Production, then deploy the updated repository. For a demo without a verified domain, use `Arcano Reservations <onboarding@resend.dev>` and submit the reservation form with your Resend account email.

## Visual direction

The revised structure takes direction from https://www.lidiaeamato.com/: oversized typography, floating object composition, contrasting editorial chapters and scroll-linked transforms. It uses Arcano’s own assets; no imagery or code was copied from the reference. Includes a full-screen keyboard-accessible navigation, room explorer and typographic menu tabs.
