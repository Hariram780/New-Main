# Echo · Knowledge Workspace

Echo is a frontend web application for organizing, searching, and connecting **Emails**, **Messages**, **Docs**, **PDFs**, **Images**, and **Notes** in one workspace.

## Files

- `index.html` — Main workspace layout, multi-source capture panel, scoped search, library grid/timeline, and media preview modal.
- `styles.css` — Light and dark themes, responsive layout, source-type badges, drag-and-drop upload styling, and preview modal styles.
- `app.js` — Retrieval and cross-linking engine (`rankNotes`), file upload & preview handling (`.pdf`, `.eml`, `.txt`, `.md`, `.csv`, `.doc/.docx`, images), filtering, and JSON/Markdown import & export.
- `echo-standalone.html` — Single-file standalone bundle combining `index.html`, `styles.css`, and `app.js`.
- `echo-memory.zip` — Archive of the web application files.

## Features

- **Multi-Source Capture & Drag-and-Drop**: Add **Emails** (`From`, `To`, `.eml` parsing), **Messages** (`Sender`, `Channel`), **Docs** (`.txt`, `.md`, `.csv`, `.doc/.docx`), **PDFs** (embedded preview + downloadable attachment), **Images** (thumbnail & full-size preview), and **Notes**.
- **Scoped Search & Excerpt Matching**: Search across all sources or narrow by Emails, Messages, Docs, PDFs, Images, or Notes. Echo quotes matching text verbatim, highlights shared keywords, and surfaces earlier related context.
- **Preview & Connections Modal**: Inspect full content, preview images or PDFs inline, download attached files, pin or edit items, and jump to connected items across different source types.
- **Filtering, Timeline & Exports**: Filter by type, project, search query, pinned, or user-added status; switch between Cards and Timeline views; and export or import backups as JSON or Markdown.
