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

## Run with the backend

The project includes a small Node.js server and a local SQLite database. It serves the frontend and stores workspace items in `data/echo.sqlite`.

1. Install Node.js 22.13 or newer.
2. Open a terminal in this folder.
3. Run `npm start`.
4. Open `http://localhost:3000` in your browser.

There are no npm packages to install. The browser keeps a local copy as a backup and syncs workspace items to the backend when it is running. The API has `GET /api/items`, `PUT /api/items`, and `GET /api/health` routes.

## Enable Echo AI Chat

1. Copy `.env.example` to `.env` in this folder.
2. Open `.env` and add your Adaption API key after `ADAPTION_API_KEY=`. Keep this file private; `.gitignore` excludes it from Git.
3. Stop the current server with `Ctrl+C`, then run `npm.cmd start` again.
4. Open the **Echo AI Chat** section and send a message.

The chat uses Adaption's chat-completions API. Attach one PDF or PNG, JPG, or WebP image at a time; the attachment stays active for follow-up questions until you remove it or start a new chat. Files must be under 8 MB. Each AI reply has a **Save as PDF** action; in the print window, choose **Save as PDF**. The PDF includes the question, attached filename (if any), and AI response. The default model can be changed with `ADAPTION_MODEL` in `.env`. Chat history and attachments stay in the current browser tab and are sent to Adaption when you chat. The chatbot is general-purpose and does not read the workspace notes. Avoid sending private personal information. Check your Adaption account's credit use before chatting; ask a parent or guardian for help if account setup asks for payment details.

This starter is for a single local workspace and has no sign-in or cloud hosting. Don't put real private emails or documents on a public server without adding authentication and access controls first.
