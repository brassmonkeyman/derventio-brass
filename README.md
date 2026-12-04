# Derventio Brass website

A static, dependency-free site for Derventio Brass (Derby brass ensemble, formed 1993).
Plain HTML, CSS and JavaScript: no WordPress, database or build step.

## Pages

`index.html` (Home), `about.html`, `players.html`, `conductor.html`, `concerts.html`, `repertoire.html`,
`photos.html`, `links.html`, `contact.html`.

All wording comes from the existing derventiobrass.co.uk site. The logo (`images/logo.png`), header photo
(`images/header.jpg`) and gallery photos were copied from it, and the cream, charcoal and slate colours follow it.
The accent colour is antique brass (`--accent` at the top of `css/styles.css`).

## Files

| Path | What it is |
| --- | --- |
| `css/styles.css` | All styling. Colours and fonts are CSS variables at the top |
| `js/main.js` | Concert diary, countdown, repertoire filter, photo lightbox, mobile menu |
| `data/concerts.json` | **The concert diary.** Add a concert here and it appears automatically |
| `data/photos.json` | **The photo gallery.** Add photos here |
| `images/` | Logo, header photo and gallery photos |

## Adding a concert

Add an object to the array in `data/concerts.json`:

```json
[
  {
    "date": "2027-03-14",
    "time": "19:30",
    "title": "Spring Concert",
    "venue": "Derby Cathedral",
    "town": "Derby",
    "tag": "Concert",
    "notes": "Programme includes Pictures at an Exhibition.",
    "link": "https://example.com/tickets",
    "linkText": "Tickets"
  }
]
```

- `date` (required) is `YYYY-MM-DD`. `time` is 24-hour and defaults to 19:30.
- `title`, `venue`, `town`, `tag`, `notes`, `link` and `linkText` are optional.
- Concerts move to the **Past** tab automatically once their date has passed.
- The home page shows the next concert with a live countdown, and lists upcoming concerts.
- With no concerts, the site shows the old site's wording: "No events" and "No concert dates in the diary".

## Adding photos

Put image files in `images/`, then add entries to `data/photos.json`:

```json
{ "src": "images/spring-concert-2027.jpg", "caption": "Spring Concert, Derby Cathedral", "alt": "Derventio Brass on stage" }
```

The home page shows the last six entries in the list, newest first, so add new photos at the end.

## Previewing locally

`fetch()` needs the site served over HTTP, so use a local server rather than opening `index.html` directly:

```powershell
npx serve .
```

## Contact and mailing list

- General enquiries: David & Penny Blackwell, info@derventiobrass.co.uk (no phone number is published)
- Mailing list: the sign-up form on the Contact page (`contact.html#subscribe`) posts to the Mailchimp list
  `u=3c7ea6f52993fed75c2980ccf`, `id=9d6a104432`, the same list the old site used. Other "subscribe" links point to that form.
  (The old `eepurl.com/dtOpo5` short link goes to a Mailchimp list that no longer exists, so do not use it.)

## Previews (Cloudflare Pages)

Every branch and pull request gets its own preview link from Cloudflare Pages, so changes can be checked before
they are merged. Merging to `main` publishes the GitHub Pages copy (`.github/workflows/deploy.yml`).

One-time setup, in the Cloudflare dashboard:

1. Workers & Pages, Create, Pages, Connect to Git, and choose `brassmonkeyman/derventio-brass`.
2. Production branch: `main`. Framework preset: None. Build command: `sh scripts/build.sh`. Build output directory: `public`.
   The script copies only the site files into `public/`, so files such as this README and `.github/` are not
   published. To change settings on an existing project: Workers & Pages, `derventio-brass`, Settings, Builds.
3. Save and deploy. Cloudflare then comments on each pull request with its preview link.
4. To make previews private, add a Cloudflare Access policy to the `*.derventio-brass.pages.dev` preview domain
   (Zero Trust, Access, Applications). Without it, preview links are public to anyone who has the address.

## Building the site folder

`sh scripts/build.sh` collects the site files into `public/` (ignored by git). Cloudflare Pages and the GitHub Pages
workflow both run it, so they publish the same files.

## Hosting

Any static host works. Run the build script and upload the contents of `public/`.
