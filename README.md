# Backup of the old Derventio Brass WordPress site

A copy of the public WordPress site at https://www.derventiobrass.co.uk/, taken on
5 December 2026, before the domain moves to the new static site (branch `main`).

This branch holds only the backup. It is not the new website and is never merged into it.

## What's here

- `site/` – every public page as it was served (73 HTML pages), plus the images,
  stylesheets, scripts and other files they use (229 files). Folder paths match the old
  URLs, so `/players/trevor-lax/` is `site/players/trevor-lax/index.html`.
- `wp-json/` – the WordPress content export from the site's public API:
  pages (26), posts (7), media library entries (43) and the navigation menu.
- `manifest.json` – every URL that was saved, the file it went to and its HTTP status.

Pages include the ones the new site doesn't have: bios for Mark Needham, Trevor Lax and
Penny Blackwell, `/gallery/`, `/concerts/`, the old concert archives, and the events
plugin's event and venue pages.

## Limits

This is a copy of what visitors could see. It does not include the WordPress database,
drafts, users, plugin settings or the theme's source. For those, use a WordPress export
(Tools → Export) or the hosting company's backup, which need the WordPress login.

Links inside the pages still point at the live domain, so open a page's file to read it
rather than expecting the links to work offline.
