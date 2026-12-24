# Tarotail website

Plain HTML and CSS for tarotail.app. There is nothing to install or build.

- Preview: `npx serve .` (links start with `/`, so opening the files directly will not load the styles)
- Colours and fonts: `assets/site.css`, matching the app's `theme/colors.ts`
- "Draw a card" sampler: `assets/draw.js`
- Contact form: `assets/contact.js` on the Support page, and `api/contact.mjs`, a Vercel function that emails the team through Resend.
  It needs `RESEND_API_KEY` in the Vercel project's environment variables. Never put the key in this repository.
- `vercel.json` sends the app's `/legal/...` links to these pages and sets security headers. On another host, set those up there.

To add a teammate, copy an `<li>` block in `team/index.html`, change its matching ids, and put a 600 x 800
photo in `assets/img/team/`.

The privacy policy and terms must say the same thing as the copies in the app repo
(`apps/mobile/src/content/legal.ts` and `apps/api/src/legal/documents.ts`). Change them together.
