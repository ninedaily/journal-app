# Journal

A personal journaling web app. Write long-form entries with photos, then read them in a blog-style feed (like Threads or Facebook posts, but built for paragraphs and images).

## Features

- **Easy writing** — Large editor, optional title, publish in one click
- **Images** — Upload, drag & drop, or paste from clipboard (up to 10 per entry)
- **Feed view** — Cards with excerpts, photo grids, word counts
- **Full post view** — Tap any entry to read the complete text and images
- **Local storage** — Entries stay in your browser (`localStorage`); no account or server required

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
cd /Users/nine/Documents/journal-app
python3 -m http.server 8080
```

Then visit [http://localhost:8080](http://localhost:8080).

## Files

| File         | Purpose                          |
| ------------ | -------------------------------- |
| `index.html` | App structure                    |
| `styles.css` | Layout and typography            |
| `app.js`     | Entries, feed, compose, storage  |

## Privacy

All data is stored only in this browser on this device. Clearing site data or using a different browser will not show your entries.
