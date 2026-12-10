# Portfolio

A static site: no build step, no framework.

| File | What it is |
|---|---|
| `content.js` | **All the text and numbers.** Edit this to update the site. |
| `assets/Aryan_Agarwal_Resume.pdf` | Resume linked from the nav and the contact section. Replace it with the new PDF, keeping the same name. |
| `index.html`, `app.js`, `styles.css` | Layout, rendering and styling. Usually no need to touch. |

## Updating content

- **New project**: copy one object in `projects` in `content.js`. `flow` is the pipeline strip (`hot: true` highlights a step in orange, `end: true` makes it the dark final box). Use 3 `metrics`.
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
