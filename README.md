# Portfolio

A static site: no build step, no framework.

| File | What it is |
|---|---|
| `content.js` | **All the text and numbers.** Edit this to update the site. |
| `assets/Aryan_Agarwal_Resume.pdf` | Resume linked from the nav and the contact section. Replace it with the new PDF, keeping the same name. |
| `index.html`, `app.js`, `styles.css` | Layout, rendering and styling. Usually no need to touch. |

## Updating content

- **New project**: copy one object in `projects` in `content.js`. `flow` is the pipeline strip on the card (`hot: true` highlights a step in orange, `end: true` makes it the dark final box). Use 3 `metrics`.
- **Case study page** (opens at `#/work/<slug>`): fill the project's `caseStudy`. `architecture.lanes` draws the clickable diagram (each node's `d` is what it does, optional `why` is why it matters; put nodes in `[ ]` to show them side by side), `trace` is the "Walk through a request" steps, `results` is the table (`bars: 3` draws bars in column 3), then `decisions` and `limits`.
- **Search palette**: Ctrl+K (⌘K on Mac) or `/` opens it; case studies are added to it automatically.
- **Smaller build**: add to `more`. A new `tag` automatically adds a filter chip.
- **Hide the "Open to roles" pill**: set `status: ""`.

## Run locally

```powershell
python -m http.server 5173
```

Then open http://localhost:5173. Opening `index.html` directly also works in most browsers.

## Deploy (Vercel)

1. Push this folder to a GitHub repo.
2. On vercel.com, choose **Add New → Project**, import the repo, set Framework Preset to **Other**, and deploy. No build command is needed.
- **Demo video**: set `media.video` in a case study, with `length` (like "1:45"). The "Watch demo" buttons on the cards, case study, experience section and search appear on their own.
