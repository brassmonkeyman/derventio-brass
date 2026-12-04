# Derventio Brass website: backlog

The baseline is the site as merged from the "Rebuild the home page to match the original site" pull request:
nine pages, wording and structure taken from the existing derventiobrass.co.uk, the original logo and header photo,
cream and charcoal with an antique-brass accent.

Everything below is a proposal, not a commitment. Each item has a recommendation, an effort (S, M, L) and a value
for the site's main purpose: **raising the band's profile and advertising concerts**.

## Put back from the first design (removed to match the original)

| Item | Recommendation | Effort | Value |
| --- | --- | --- | --- |
| **Next-concert banner** on the home page, shown only when a concert is in the diary | **Do.** The one removed item that directly serves the main purpose. Show it only when there is a concert, so there is never an empty box. Put it above the group photo | S | High |
| **Countdown** on that banner | **Maybe.** Nice touch, but only helps for concerts within a few weeks. Show it only when the concert is within 60 days; otherwise just the date. (The old countdown code was removed with the events rebuild in December 2026; it would need rewriting for `data/events.json`) | S | Medium |
| **Photo strip** on the home page (latest six photos, linking to Photos) | **Do, later.** Good for a visual profile, low effort. The gallery already feeds it. Needs recent photos to be worth it: the newest is 2019 | S | Medium |
| **Contact / "book the band" panel** at the foot of the home, About and Repertoire pages | **Do.** Bookings and collaborations are part of the original home text, so a clear contact button is on-purpose. Reuse the original wording | S | High |
| **Large hero heading** ("Derventio Brass" in big type) | **Skip.** The original opens with the group photo, and the logo already names the band. A big heading adds nothing and pushes the photo down | n/a | Low |

## Housekeeping on what is already built

| Item | Recommendation | Effort |
| --- | --- | --- |
| ~~Publish only the site files~~ Done: `scripts/build.sh`. Check the Cloudflare Pages build command is `sh scripts/build.sh` with output `public` | Check | S |
| Add a proper 404 page (Cloudflare currently serves the home page with "200 OK" for missing addresses) | Do | S |
| Check the site on a real phone and run a Lighthouse pass (speed, accessibility, contrast of the brass accent) | **Do before going live** | S |
| Resize `images/header.jpg` (452 KB) and the gallery photos, and serve WebP | Do | S |
| Remove code left from the first design (countdown and next-card code if not reinstated, merged CSS overrides). Tidy `styles.css` | Do after the items above | M |
| Replace wording not on the original: the empty-gallery message, the "Subscribe" button label | Decide | S |

## Features that would raise the band's profile

| Item | Recommendation | Effort | Value |
| --- | --- | --- | --- |
| ~~**Event data for Google**~~ Done (December 2026): each event page adds schema.org `MusicEvent` data. Check with Google's Rich Results Test once real events are added | Check | S | High |
| **Social sharing image** (group photo as the preview when the site is shared on Facebook) | **Do** | S | High |
| ~~**Add to calendar**~~ Done (December 2026) on each event page | Done | | |
| ~~**Concert detail**~~ Done (December 2026): event pages with picture, description, map link and ticket details | Done | | |
| **Past concerts archive** with photos | Later | M | Medium |
| **Contact form** with spam protection (Cloudflare Pages Functions or a form service) instead of a plain email link | Later; needs a decision on where messages go | M | Medium |
| ~~**Mailing-list sign-up embedded**~~ Done (December 2026): the Contact page has the Mailchimp form; Mailchimp still opens in a new tab to confirm | Done | | |
| **Privacy-friendly visitor stats** (Cloudflare Web Analytics, free, no cookie banner needed) | Do, to see whether it works | S | Medium |
| ~~**Easier concert editing**~~ Done (December 2026): the events admin at `/admin/`. Still needs a GitHub token per person; add the Sveltia CMS Authenticator (Cloudflare Worker) if non-technical people need to sign in | Later | M | Medium |
| **Event page previews on Facebook**: event pages are filled in by JavaScript, so a shared link shows the site's general preview, not the event's picture | Later; needs a small build step that writes one HTML file per event | M | Medium |
| **Photo gallery polish**: previous/next arrows and keyboard arrows in the lightbox, photos grouped by year | Do | M | Medium |

## Going live on derventiobrass.co.uk

Not started. This changes the live site, so it needs your go-ahead at each step.

1. Check where the domain's email is hosted before touching DNS, so email does not stop.
2. Move the domain's DNS records to Cloudflare, or add a CNAME for the site to Cloudflare Pages.
3. Add `www` and the bare domain, with one redirecting to the other.
4. **Redirect the old WordPress addresses** (for example `/about-derventio-brass/`, `/concert-dates/`, `/players/`, `/conductor/`, `/repertoire/`, `/photos/`, `/contact-us/`, `/links/`) to the new pages, so search engines and existing links keep working.
5. Add Cloudflare Access to preview links if they should be private.
6. Switch off the old WordPress site only after the new one has run live for a while, and keep a backup.

## Questions to settle with the band

- **Roster:** the Players page lists 13 people. The old site's menu also linked pages for Mark Needham, Trevor Lax and Penny Blackwell. Who is current?
- **Spelling:** the new site uses Gabrieli and Prokofiev (the old site had Gabrielli and Prokoviev). Keep the corrections?
- **Contact:** are David and Penny Blackwell still the right contacts? (The phone number was removed from the site in December 2026.)
- **Twitter:** the old site links to Twitter; the account may now be on X. Check the link still works, and whether to add other social accounts.
- **Photos:** the newest is from 2019. Are there more recent ones, and is everyone in them happy for them to appear?
- **Player pages:** the old site also has bio pages for Mark Needham, Trevor Lax and Penny Blackwell, who are not on the current Players list. They are not on the new site. Add them if they are still in the band.
