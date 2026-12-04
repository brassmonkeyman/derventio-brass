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
| **Countdown** on that banner | **Maybe.** Nice touch, but only helps for concerts within a few weeks. Show it only when the concert is within 60 days; otherwise just the date. The code already exists | S | Medium |
| **Photo strip** on the home page (latest six photos, linking to Photos) | **Do, later.** Good for a visual profile, low effort. The gallery already feeds it. Needs recent photos to be worth it: the newest is 2019 | S | Medium |
| **Contact / "book the band" panel** at the foot of the home, About and Repertoire pages | **Do.** Bookings and collaborations are part of the original home text, so a clear contact button is on-purpose. Reuse the original wording | S | High |
| **Large hero heading** ("Derventio Brass" in big type) | **Skip.** The original opens with the group photo, and the logo already names the band. A big heading adds nothing and pushes the photo down | n/a | Low |

## Housekeeping on what is already built

| Item | Recommendation | Effort |
| --- | --- | --- |
| Publish only the site files from Cloudflare Pages (build command `mkdir public && cp *.html public/ && cp -r css js data images public/`, output `public`). Today `README.md` and `.github/` are also served | **Do soon** | S |
| Add a proper 404 page (Cloudflare currently serves the home page with "200 OK" for missing addresses) | Do | S |
| Check the site on a real phone and run a Lighthouse pass (speed, accessibility, contrast of the brass accent) | **Do before going live** | S |
| Resize `images/header.jpg` (452 KB) and the gallery photos, and serve WebP | Do | S |
| Remove code left from the first design (countdown and next-card code if not reinstated, merged CSS overrides). Tidy `styles.css` | Do after the items above | M |
| Replace wording not on the original: the empty-gallery message, the Upcoming and Past tab labels, the "Subscribe" button label | Decide | S |

## Features that would raise the band's profile

| Item | Recommendation | Effort | Value |
| --- | --- | --- | --- |
| **Event data for Google** (schema.org `Event` markup generated from `data/concerts.json`) so concerts can appear in search results | **Do.** Best return for the stated purpose | M | High |
| **Social sharing image** (group photo as the preview when the site is shared on Facebook) | **Do** | S | High |
| **Add to calendar** link on each concert (`.ics` file) | Do | M | Medium |
| **Concert detail**: poster or programme, ticket link, map link, notes | Do when the first real concert is added; the data file already supports title, venue, notes and a link | S | Medium |
| **Past concerts archive** with photos | Later | M | Medium |
| **Contact form** with spam protection (Cloudflare Pages Functions or a form service) instead of a plain email link | Later; needs a decision on where messages go | M | Medium |
| **Mailing-list sign-up embedded** on the site instead of opening Mailchimp in a new tab | Later | S | Medium |
| **Privacy-friendly visitor stats** (Cloudflare Web Analytics, free, no cookie banner needed) | Do, to see whether it works | S | Medium |
| **Easier concert editing** for people who do not use GitHub (for example a form that opens a pull request, or a spreadsheet that publishes the JSON) | Later; worth it once the site is live and several people update it | L | Medium |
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
