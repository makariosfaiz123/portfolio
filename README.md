# Makarios Faiz, portfolio

Next.js, TypeScript and GSAP. The opening, the portrait and the moving ground are drawn with plain WebGL2.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build` makes the production version, `npm start` serves it.

## Add a certificate

1. Put its picture in `public/certificates/` (make the folder the first time).
2. In `lib/site.ts`, add it at the top of `certificates`:

```ts
{ title: "Name of the certificate", from: "Who gave it", when: "March 2027", image: { src: "/certificates/name.jpg", width: 1600, height: 1130 }, link: "https://..." },
```

`image` and `link` are optional. The certificates part shows up on the page with the first one. After six, the rest wait behind "Show all".

## Add a project

1. Put its pictures in `public/work/`.
2. In `lib/projects.ts`, copy one of the entries and change it. Its page at `/work/<slug>` is made by itself.
3. `featured: true` gives it a full card on the home page. Without it, the project is listed under "More builds".
4. `look` holds its colours: `bg` and `fg` for the card, `glow` for the light it throws on the ground. Set `dark: true` when `bg` is a dark colour.

A moving card needs a short silent recording, 1280 by 800 and under about 500 KB, with its first frame as the poster:

```
ffmpeg -i recording.mp4 -t 8 -an -vf "scale=1280:800,fps=30" -c:v libx264 -crf 27 -pix_fmt yuv420p -movflags +faststart name-loop.mp4
ffmpeg -i name-loop.mp4 -frames:v 1 -q:v 3 name-loop.jpg
```

Then add `clip: { src: "/work/name-loop.mp4", poster: "/work/name-loop.jpg", alt: "What it shows" }`.

## Change the rest

| What | Where |
| --- | --- |
| Links, email, skills, education, smaller builds | `lib/site.ts` |
| The LEX role panel, steps and tables | `lib/lex.ts` |
| CV | `public/Makarios-Faiz-CV.pdf` (keep the file name) |
| Colours of the light and dark look | the top of `app/globals.css`, and the ground in `components/land.ts` |

## Good to know

- The opening plays once per browser session, on the home page only. To see it again, open the site in a new tab. People who ask their system for less motion never see it.
- The MF letters live in `lib/mark.ts`. The opening and the logo in the header both read them from there.
- "Start a project" writes a message and opens WhatsApp or the mail app with it. The site stores nothing.
- When the site has its own domain, set `NEXT_PUBLIC_SITE_URL` to it. On Vercel the address is picked up by itself.
- Fonts: DINish and Hubot Sans, both SIL Open Font License (`app/fonts/`). Logos: simple-icons (CC0) and devicon (MIT).
