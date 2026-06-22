# Play Date — Burlington

Marketing site for Play Date, a children's art studio and home-based after-school
care in Burlington, Ontario, founded by Priyanka Chhabra.

Two pages, no framework, no build server: plain static HTML/CSS/JS. It deploys to
Vercel (or any static host) as-is.

## Files

| File | What it is |
|------|------------|
| `index.html` | Home page (hero, PlayDates, art camps, summer camp, after-school, moments, contact) |
| `heart.html` | "Heart behind the Art" founder story |
| `styles.css` | Base styles + keyframe animations |
| `app.js` | All interactions: hover states, scroll reveals, scroll-progress bar, hero paint-trail, contact form |
| `assets/` | Logo and founder image |
| `build-site.js` | Regenerates `index.html` from the original Claude design file in `design/` (not needed for normal edits) |
| `design/` | Reference copy of the original design source (not deployed) |

## Editing

Just edit `index.html` / `heart.html` / `styles.css` / `app.js` directly and
redeploy. The styles are inline on elements, matching the original design.

### Swapping in real images
Two assets are placeholders until the real files are added:

- **Logo** — replace `assets/logo.svg` with the official logo (keep the filename,
  or update the `<img src>` / `<link rel="icon">` references if the extension changes).
- **Founder photo** — drop the real photo in `assets/` and point the two
  `assets/founder.svg` references (in `index.html` and `heart.html`) at it.
- **Session photos** — the three "Moments" frames on the home page are styled
  placeholders (`.photo-slot`). Replace each with `<img src="...">` when photos exist.

## Contact form
The form does not post to a server. On submit it composes a pre-filled email and
shows a "Send via email app" button (opens the visitor's mail client to
`priyanka@playdateburlington.ca`). No backend or third-party service required.

## Business details (single source of truth in the markup)
- Founder: Priyanka Chhabra
- Phone: 647-871-5986
- Email: priyanka@playdateburlington.ca
- Address: 2232 Casselman Court, Burlington, ON
- Summer Camp 2026: Batch 1 Jul 6–11, Batch 2 Jul 20–25 · Half-day $99/wk · Full-day $149/wk

## Deploy
```bash
vercel deploy --prod    # from this folder
```
