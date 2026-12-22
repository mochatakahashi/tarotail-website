# Tarotail website

Plain HTML and CSS for tarotail.app. There is nothing to install or build: any static host can serve this folder.

- Preview: `npx serve .` (links start with `/`, so opening the files directly will not load the styles)
- Colours and fonts: `assets/site.css`, matching the app's `theme/colors.ts`
- "Draw a card" sampler: `assets/draw.js`
- `vercel.json` sends the app's `/legal/...` links to these pages and sets security headers. On another host, set those up there.

The privacy policy and terms must say the same thing as the copies in the app repo
(`apps/mobile/src/content/legal.ts` and `apps/api/src/legal/documents.ts`). Change them together.
