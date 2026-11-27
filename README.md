# Emissary Docs

A standalone React documentation site for the Emissary Rust SDK, covering emissary-workflow 0.2.0. The frontend builds without the Rust repository. Search runs locally over the guide content.

## Run locally

Use Node.js 20 or newer. In this directory run:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:4173. The server watches JSX and JavaScript changes. Refresh the page after editing. Set PORT to use another port.

## Static build

```sh
npm run build
```

Serve the contents of dist from a static host or open dist/index.html directly. Hash routes work on static hosts and under a subdirectory. The portable archive includes dist for offline use.

## Edit the guides

Update src/guides.js for navigation, searchable text, and article content. src/samples.json holds SDK example excerpts. The quickstart is a complete application. Other Rust snippets are contextual excerpts. public/styles.css contains layout and theme rules.
# emissary-web
